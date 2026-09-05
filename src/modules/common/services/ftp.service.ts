import { Injectable, Logger } from '@nestjs/common';
import * as AWS from 'aws-sdk';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { Captions } from 'src/core';
import { FileUpload } from 'graphql-upload/processRequest.mjs';
import { Readable } from 'stream';
import { Model } from 'sequelize-typescript';
import * as sharp from 'sharp';

@Injectable()
export class FtpService {
  private readonly logger = new Logger(FtpService.name);
  private readonly s3: AWS.S3;
  private readonly s3Client: S3Client;
  constructor() {
    this.s3 = new AWS.S3({
      // endpoint: process.env.s3_baseUrl + '/' + process.env.s3_bucketName,
      endpoint: process.env.s3_baseUrl,
      accessKeyId: process.env.s3_accessKeyId,
      secretAccessKey: process.env.s3_secretAccessKey,
      s3BucketEndpoint: true,
      correctClockSkew: true,
      // region: 'eu2',
      s3ForcePathStyle: true,
    });
    // Create a client with your Contabo endpoint
    this.s3Client = new S3Client({
      endpoint: process.env.s3_baseUrl + '/' + process.env.s3_bucketName,
      region: 'eu2', // or your Contabo region
      credentials: {
        accessKeyId: process.env.s3_accessKeyId || '',
        secretAccessKey: process.env.s3_secretAccessKey || '',
      },
      forcePathStyle: true,
    });
  }

  // Existing single upload method
  //   async s3Upload(
  //     file: Express.Multer.File,
  //     name: string,
  //   ): Promise<AWS.S3.ManagedUpload.SendData> {
  //     return this.s3_upload(
  //       file.buffer,
  //       process.env.s3_bucketName!,
  //       `${process.env.NODE_ENV}/${name}`,
  //       file.mimetype,
  //     );
  //   }

  // New batch upload method
  async batchUpload(
    files: Array<{ buffer: Buffer; originalname: string; mimetype: string }>,
    prefix: string,
  ): Promise<Array<{ url: string; name: string; originalName: string }>> {
    const uploadPromises = files.map((file) => {
      const uniqueName = `${prefix}/${Date.now()}-${file.originalname}`;
      const fullKey = `${process.env.NODE_ENV}/${uniqueName}`;
      console.log('before uploading', {
        Bucket: process.env.s3_bucketName!,
        Key: fullKey,
        Body: file.buffer,
        ACL: 'public-read',
        ContentType: file.mimetype,
        ContentDisposition: 'inline',
      });

      try {
        return (
          this.s3
            .putObject({
              Bucket: process.env.s3_bucketName!,
              Key: fullKey,
              Body: file.buffer,
              ACL: 'public-read',
              ContentType: file.mimetype,
              ContentDisposition: 'inline',
            })
            // .upload({
            //   Bucket: process.env.s3_bucketName!,
            //   Key: fullKey,
            //   Body: file.buffer,
            //   ACL: 'public-read',
            //   ContentType: file.mimetype,
            //   ContentDisposition: 'inline',
            // })
            .promise()
            .then(() => ({
              url: '', //result.Location, //TODO check whether this is needed??
              name: uniqueName, // Return without env prefix for DB storage
              originalName: file.originalname,
            }))
        );
      } catch (err) {
        console.error('File Upload Error:', err);
        throw err;
      }
    });
    try {
      return Promise.all(uploadPromises);
    } catch (err) {
      console.error('File Upload Error:', err);
      throw err;
    }
  }

  // New batch delete method
  async batchDelete(keys: string[]): Promise<void> {
    if (keys.length === 0) return;

    // Add environment prefix to keys
    const prefixedKeys = keys.map((key) => ({
      Key: `${Captions.workingEnvironment.getWorkingEnvironment()}/${key}`,
    }));
    console.log('object to be deleted', prefixedKeys);

    const result = await this.s3
      .deleteObjects({
        Bucket: process.env.s3_bucketName!,
        Delete: { Objects: prefixedKeys },
      })
      .promise();
    // The key to debugging is here: check the response for errors.
    if (result.Errors && result.Errors.length > 0) {
      console.error('S3 batch delete failed for some objects:');
      result.Errors.forEach((error) => {
        console.error(
          `- Key: ${error.Key}, Code: ${error.Code}, Message: ${error.Message}`,
        );
      });
      // You can decide to throw an error here if any key fails to delete
      // throw new Error('Some objects failed to delete.');
    } else {
      console.log(`Successfully deleted ${prefixedKeys.length} objects.`);
    }
  }

  // Private method remains unchanged
  // private async s3_upload(
  //   file: Buffer,
  //   bucket: string,
  //   name: string,
  //   mimetype: string,
  // ) {
  //   const params = {
  //     Bucket: bucket,
  //     Key: name,
  //     Body: file,
  //     ACL: 'public-read',
  //     ContentType: mimetype,
  //     ContentDisposition: 'inline',
  //     CreateBucketConfiguration: {
  //       LocationConstraint: 'ap-south-1',
  //     },
  //   };

  //   try {
  //     return await this.s3.upload(params).promise();
  //   } catch (e) {
  //     this.logger.error(`S3 Upload Error: ${e}`);
  //     throw e;
  //   }
  // }

  //   async upload(file, bucket, name, mimetype) {
  //     const params = {
  //       Bucket: bucket,
  //       Key: String(name),
  //       Body: file,
  //       ACL: 'public-read',
  //       ContentType: mimetype,
  //       ContentDisposition: 'inline',
  //     };
  //     let a;
  //     try {
  //       a =  await this.getS3().putObject(params).promise();
  //       return a
  //     } catch (e) {
  //       throw new BadRequestException('unable to upload file');
  //     }
  //   }

  async uploadFile(
    bucket: string,
    key: string,
    fileBuffer: Buffer,
    mimetype: string,
  ): Promise<string> {
    const uploadParams = {
      Bucket: bucket,
      Key: key,
      Body: fileBuffer,
      ContentType: mimetype,
    };
    try {
      await this.s3Client.send(new PutObjectCommand(uploadParams));
      return '';
      // return `https://${bucket}.${this.s3Client.config.endpoint}/.../${key}`; // Construct the URL
    } catch (error) {
      console.error('Error uploading file:', error);
      throw new Error('Failed to upload file to S3.');
    }
  }

  async deleteFile(bucket: string, key: string): Promise<void> {
    const deleteParams = {
      Bucket: bucket,
      Key: key,
    };
    try {
      await this.s3Client.send(new DeleteObjectCommand(deleteParams));
      console.log(`Successfully deleted file: ${key}`);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw new Error('Failed to delete file from S3.');
    }
  }

  /**
   * Converts a readable stream to a Buffer.
   */
  private streamToBuffer(stream: Readable): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      stream.on('data', (chunk) => chunks.push(chunk));
      stream.on('error', reject);
      stream.on('end', () => resolve(Buffer.concat(chunks)));
    });
  }

  /**
   * Processes an array of file upload promises, converting them into a structured format.
   */
  async processUploads(uploadPromises: Promise<FileUpload>[]) {
    return Promise.all(
      uploadPromises.map(async (promise) => {
        const { filename, createReadStream, mimetype } = await promise;
        const buffer = await this.streamToBuffer(createReadStream());
        const compressedBuffer = await sharp(buffer)
          .resize(800) // Optional: resize to a max width
          .jpeg({ quality: 80 }) // Compress to 80% quality JPEG
          .toBuffer();
        return {
          originalname: filename,
          buffer: compressedBuffer,
          mimetype: mimetype,
        };
      }),
    );
  }

  async deletePhoto(
    entity: { photoUrls?: { cover?: string; others: string[] } } & Model,
    photoUrl: string,
  ): Promise<boolean> {
    // 1. Check if the photo exists in the entity's records
    const photos = entity.photoUrls;
    if (!photos) {
      return false;
    }

    const isCoverPhoto = photos.cover === photoUrl;
    const isOtherPhoto =
      !isCoverPhoto && photos.others.some((url) => url === photoUrl);

    if (!isCoverPhoto && !isOtherPhoto) {
      throw new Error('Invalid photo'); // Photo does not exist
    }

    // 2. Delete the photo from the FTP/S3 service
    await this.batchDelete([photoUrl]);

    // 3. Update the database record
    if (isCoverPhoto) {
      photos.cover =
        photos.others.filter((f) => f !== photoUrl)[0] || undefined;
    }

    const updatedOthers = photos.others.filter((url) => url !== photoUrl);
    photos.others = updatedOthers;

    const fieldsToUpdate: Partial<typeof entity> = {};
    fieldsToUpdate.photoUrls = photos;

    //sequelize's behavior with json objects. That's why have to forcefully mention the change
    entity.changed('photoUrls', true);
    entity.set(fieldsToUpdate);

    await entity.save();

    return true;
  }
}

// /* eslint-disable @typescript-eslint/no-unsafe-member-access */
// /* eslint-disable @typescript-eslint/no-unsafe-call */
// /* eslint-disable @typescript-eslint/no-unsafe-assignment */
// import { Injectable } from '@nestjs/common';
// import { PassThrough } from 'stream';
// import * as fastCsv from 'fast-csv';
// import * as PDFDocument from 'pdfkit';
// import {
//   ExportConfig,
//   ExportFile,
// } from 'src/modules/reports/dto/export-config.dto';

// @Injectable()
// export class ExportService {
//   async prepareFile<T>(
//     data: T[],
//     format: 'csv' | 'pdf',
//     config: ExportConfig,
//   ): Promise<ExportFile> {
//     if (format === 'csv') {
//       return this.generateCSV(data, config);
//     }

//     if (format === 'pdf') {
//       return this.generatePDF(data, config);
//     }

//     throw new Error('Invalid format');
//   }

//   async generateCSV<T>(data: T[], config: ExportConfig): Promise<ExportFile> {
//     const stream = new PassThrough();
//     const chunks: Buffer[] = [];

//     return new Promise((resolve, reject) => {
//       // Transform data using the provided transformer
//       const transformedData = data.map(config.dataTransformer);

//       fastCsv.write(transformedData, { headers: config.headers }).pipe(stream);

//       stream.on('data', (chunk) => chunks.push(chunk));
//       stream.on('end', () => {
//         const buffer = Buffer.concat([
//           Buffer.from('\ufeff'), // UTF-8 BOM for Excel compatibility
//           Buffer.concat(chunks),
//         ]);

//         resolve({
//           fileName: config.fileName.endsWith('.csv')
//             ? config.fileName
//             : `${config.fileName}.csv`,
//           mimeType: 'text/csv',
//           buffer,
//         });
//       });
//       stream.on('error', reject);
//     });
//   }

//   async generatePDF<T>(data: T[], config: ExportConfig): Promise<ExportFile> {
//     return new Promise((resolve) => {
//       const doc = new PDFDocument({ margin: 50 });
//       const chunks: Buffer[] = [];

//       doc.on('data', (chunk) => chunks.push(chunk));
//       doc.on('end', () => {
//         resolve({
//           fileName: config.fileName.endsWith('.pdf')
//             ? config.fileName
//             : `${config.fileName}.pdf`,
//           mimeType: 'application/pdf',
//           buffer: Buffer.concat(chunks),
//         });
//       });

//       // Add title
//       doc.fontSize(16).text(config.sheetName || 'Report', { align: 'center' });
//       doc.moveDown();

//       // Transform and add data to PDF (customize as needed)
//       const transformedData = data.map(config.dataTransformer);
//       console.log('Transformed Data for PDF:', transformedData);
//       // Create a simple table
//       //   this.generatePDFTable(doc, transformedData, config.headers);

//       doc.end();
//     });
//   }

//   //   private generatePDFTable(
//   //     doc: PDFKit.PDFDocument,
//   //     data: Record<string, any>[],
//   //     headers: string[],
//   //   ): void {
//   //     if (data.length === 0) return;

//   //     // Calculate column widths
//   //     const pageWidth = doc.page.width - 100; // margins
//   //     const colWidth = pageWidth / headers.length;

//   //     // Draw headers
//   //     doc.fontSize(10).font('Helvetica-Bold');
//   //     let x = 50;
//   //     headers.forEach((header) => {
//   //       doc.text(header, x, doc.y, { width: colWidth, align: 'left' });
//   //       x += colWidth;
//   //     });
//   //     doc.moveDown();
//   //     doc.font('Helvetica');

//   //     // Draw data rows
//   //     data.forEach((row, index) => {
//   //       x = 50;

//   //       // Check if we need a new page
//   //       if (doc.y > doc.page.height - 100) {
//   //         doc.addPage();
//   //       }

//   //       Object.values(row).forEach((value) => {
//   //         const text = value?.toString() || '';
//   //         doc.text(text, x, doc.y, { width: colWidth, align: 'left' });
//   //         x += colWidth;
//   //       });

//   //       doc.moveDown();
//   //     });
//   //   }
// }

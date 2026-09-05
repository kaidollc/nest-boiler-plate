import { registerEnumType } from '@nestjs/graphql';

export enum EntityType {
  INVOICE_STATUS = 'invoice_status',
  INVOICE_TYPE = 'invoice_type',
  PAYMENT_TYPE = 'payment_type',
  PRODUCT_CATEGORY_TYPE = 'product_category_type',
  PRODUCT_MATERIAL_TYPE = 'product_material_type',
  TAX_DEDUCTION_TYPE = 'tax_deduction_type',
  TAX_TYPE = 'tax_type',
}

registerEnumType(EntityType, {
  name: 'EntityType',
  description: 'Supported entity types for dropdown lookups',
});

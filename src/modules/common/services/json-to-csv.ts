import * as fs from 'fs';

const data = [ 
      {
        "productId": 245,
        "productTitle": " Joona 50",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 495.91
      },
      {
        "productId": 444,
        "productTitle": " Marhaba Balm",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 36
      },
      {
        "productId": 568,
        "productTitle": " Nexra Toothpaste",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 105
      },
      {
        "productId": 216,
        "productTitle": " Samsol Hair Color",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 680
      },
      {
        "productId": 133,
        "productTitle": "Baba Custard 120g",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 3440
      },
      {
        "productId": 114,
        "productTitle": "Bake Parlor Coloured Flavoured Vermicelli, 200g",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 840
      },
      {
        "productId": 114,
        "productTitle": "Bake Parlor Coloured Flavoured Vermicelli, 200g",
        "locationId": 3,
        "locationName": "Qaim Khani Colony",
        "remainingQuantity": 0,
        "amount": 560
      },
      {
        "productId": 572,
        "productTitle": "Baking Soda",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 2610
      },
      {
        "productId": 621,
        "productTitle": "BRUSH 100",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 1331.2275
      },
      {
        "productId": 67,
        "productTitle": "Cardamom (Badi Ilaichi)",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 0.0766
      },
      {
        "productId": 80,
        "productTitle": "Chinese Flavoured Salt (China Namak)",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 1274
      },
      {
        "productId": 628,
        "productTitle": "Cold Drink, 1.5 Liter",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 0.0612
      },
      {
        "productId": 207,
        "productTitle": "colgate 220",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 380
      },
      {
        "productId": 209,
        "productTitle": "colgate 70",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 4
      },
      {
        "productId": 94,
        "productTitle": "Cutter Red Chilli (Cutter Mirch)",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 1638.9639
      },
      {
        "productId": 564,
        "productTitle": "Dalda Cooking Oil, Bottle 5Liter",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 2750
      },
      {
        "productId": 563,
        "productTitle": "Dalda Corn Oil, 1Liter ",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 2220
      },
      {
        "productId": 550,
        "productTitle": "Dentonic Tooth Powder 90g",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 210
      },
      {
        "productId": 202,
        "productTitle": "doctor toothpaste 100",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 15
      },
      {
        "productId": 403,
        "productTitle": "FAIR&LOVELY 50",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 1042.8
      },
      {
        "productId": 338,
        "productTitle": "fair&lovely sachet",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 11.5
      },
      {
        "productId": 677,
        "productTitle": "Fine 10kg",
        "locationId": 3,
        "locationName": "Qaim Khani Colony",
        "remainingQuantity": 0,
        "amount": 70.41
      },
      {
        "productId": 569,
        "productTitle": "Hashmi Tooth Paste",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 160
      },
      {
        "productId": 284,
        "productTitle": "Head And Shoulder Shampoo, 185ML",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 80
      },
      {
        "productId": 413,
        "productTitle": "home tea 125gm",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 60
      },
      {
        "productId": 404,
        "productTitle": "JOHN 30",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 1860
      },
      {
        "productId": 558,
        "productTitle": "joona 40",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 420
      },
      {
        "productId": 307,
        "productTitle": "lacha",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 0.0073
      },
      {
        "productId": 21,
        "productTitle": "Lemon Max Dish Wash Bar, 110g",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 1409.58
      },
      {
        "productId": 21,
        "productTitle": "Lemon Max Dish Wash Bar, 110g",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 98
      },
      {
        "productId": 271,
        "productTitle": "Lemon Max Dish Wash Bar, 60g",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 403
      },
      {
        "productId": 554,
        "productTitle": "Lemon Max Dish Wash Liquid, 450ML",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 150
      },
      {
        "productId": 184,
        "productTitle": "Lifebouy Soap, 70g ",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 5.6
      },
      {
        "productId": 145,
        "productTitle": "LUX Soap, 163g ",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 1310.2351
      },
      {
        "productId": 607,
        "productTitle": "masalah packet 40",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 666
      },
      {
        "productId": 606,
        "productTitle": "masalah packet 60",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 110
      },
      {
        "productId": 157,
        "productTitle": "Mezan Hurdum Tea, 160g",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 20
      },
      {
        "productId": 544,
        "productTitle": "mota taatri",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 900
      },
      {
        "productId": 555,
        "productTitle": "Mughal Chakki Ata, Bag 5kg",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 30181
      },
      {
        "productId": 556,
        "productTitle": "Mughal Fine Ata, Bag 5kg",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 6435
      },
      {
        "productId": 211,
        "productTitle": "National Ketchup Sachet, 30g",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 110
      },
      {
        "productId": 8,
        "productTitle": "National Ketchup, 800g",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 150
      },
      {
        "productId": 567,
        "productTitle": "Nestle Buniyad Milk Powder 260g",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 10
      },
      {
        "productId": 14,
        "productTitle": "Nestle Buniyad Milk Powder 910g",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 1780
      },
      {
        "productId": 12,
        "productTitle": "Nestle Everyday Tea Whitener, 560g",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 40
      },
      {
        "productId": 131,
        "productTitle": "Nestle Everyday Tea Whitener, 850g",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 610
      },
      {
        "productId": 131,
        "productTitle": "Nestle Everyday Tea Whitener, 850g",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 400
      },
      {
        "productId": 132,
        "productTitle": "Nestle Nido Forigrow 800g",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 1750
      },
      {
        "productId": 467,
        "productTitle": "Nido School Age, 430g",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 1030
      },
      {
        "productId": 510,
        "productTitle": "noodles 80",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 8.02
      },
      {
        "productId": 372,
        "productTitle": "Pak Banaspati Ghee, 1kg",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 160
      },
      {
        "productId": 369,
        "productTitle": "Pak Cooking Oil, 1Liter",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 100
      },
      {
        "productId": 279,
        "productTitle": "phulki",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 31.05
      },
      {
        "productId": 33,
        "productTitle": "Quice, 800ML",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 895
      },
      {
        "productId": 53,
        "productTitle": "Red Kidney Beans, (Lal Lobiya)",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 15
      },
      {
        "productId": 483,
        "productTitle": "rice 200",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 5250
      },
      {
        "productId": 513,
        "productTitle": "rice 250",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 12000
      },
      {
        "productId": 511,
        "productTitle": "rice 260",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 140
      },
      {
        "productId": 41,
        "productTitle": "Roasted Chickpeas (Bhune Chane)",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 2180.01
      },
      {
        "productId": 613,
        "productTitle": "Rooh Afza, 425ML",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 1544
      },
      {
        "productId": 613,
        "productTitle": "Rooh Afza, 425ML",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 104
      },
      {
        "productId": 274,
        "productTitle": "Rooh Afza, 800ML",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 852
      },
      {
        "productId": 274,
        "productTitle": "Rooh Afza, 800ML",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 97
      },
      {
        "productId": 570,
        "productTitle": "Rub X Surf, 1kg",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 2640
      },
      {
        "productId": 327,
        "productTitle": "salt 30",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 56
      },
      {
        "productId": 175,
        "productTitle": "shampoo 5",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 10.56
      },
      {
        "productId": 451,
        "productTitle": "shoe polish 100",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 136.05
      },
      {
        "productId": 197,
        "productTitle": "Sogo Liquid Refill",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 80
      },
      {
        "productId": 546,
        "productTitle": "Special Arrowroot Powder (Ararot)",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 2520
      },
      {
        "productId": 158,
        "productTitle": "Special Tea (Khuli Patti)",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 854.81
      },
      {
        "productId": 225,
        "productTitle": "Supreme Washing Powder, 1kg",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 30
      },
      {
        "productId": 604,
        "productTitle": "Surf Excel Washing Powder, 500g",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 5
      },
      {
        "productId": 28,
        "productTitle": "Tapal Danedar Tea, 85g",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 307.16
      },
      {
        "productId": 28,
        "productTitle": "Tapal Danedar Tea, 85g",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 15
      },
      {
        "productId": 29,
        "productTitle": "Tapal Family Mixture Tea, 90g",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 283.996
      },
      {
        "productId": 428,
        "productTitle": "tezab 1.5L",
        "locationId": 2,
        "locationName": "Surjani Town",
        "remainingQuantity": 0,
        "amount": 90
      },
      {
        "productId": 182,
        "productTitle": "Tibet Deluxe Beauty Soap, 95g",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 178.48
      },
      {
        "productId": 561,
        "productTitle": "Tullo Cooking oil, 1Liter Bottle ",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 3420
      },
      {
        "productId": 549,
        "productTitle": "Vatika Naturals Hair Oil, 100ML",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 1200
      },
      {
        "productId": 112,
        "productTitle": "Vatika Naturals Hair Oil, 200ML",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 20
      },
      {
        "productId": 543,
        "productTitle": "White Cumin Powder (Zeera Podwer)",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 1437.5
      },
      {
        "productId": 82,
        "productTitle": "White Cumin Seeds (Zeera)",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 900.4771
      },
      {
        "productId": 85,
        "productTitle": "Zafrani Rang ",
        "locationId": 1,
        "locationName": "Orangi",
        "remainingQuantity": 0,
        "amount": 61.6092
      }
    ];

const headers = ['ProductId', 'ProductTitle', 'LocationId', 'LocationName', 'RemainingQty', 'Amount', 'PhysicalQty'];
const rows = data.map(item => [
  item.productId,
  `"${item.productTitle.trim()}"`,
  item.locationId,
  `"${item.locationName}"`,
  item.remainingQuantity,
  item.amount,
  '' // Empty for client entry
]);

const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
fs.writeFileSync('zero_stock_audit.csv', csvContent);
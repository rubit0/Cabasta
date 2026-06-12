import {
  PrismaClient,
  PropertyType,
  AuctionStatus,
  SyncStatus,
} from "@prisma/client";

const prisma = new PrismaClient();

const seedData = [
  {
    title: "Piso en el centro de Valencia",
    description:
      "Vivienda en planta tercera con ascensor, 85 m² útiles, 3 dormitorios y balcón.",
    type: PropertyType.APARTMENT,
    address: "Calle Colón 12",
    city: "Valencia",
    province: "Valencia",
    postalCode: "46004",
    latitude: 39.4699,
    longitude: -0.3763,
    sourceUrl: "https://subastas.boe.es/detalleSubasta.php?idSub=SEED-001",
    auction: {
      startDate: new Date("2026-06-15"),
      endDate: new Date("2026-07-05"),
      startingPrice: 98000,
      estimatedValue: 145000,
      status: AuctionStatus.SCHEDULED,
      boeReference: "SEED-001",
    },
  },
  {
    title: "Chalet unifamiliar en Las Rozas",
    description:
      "Chalet de 220 m² construidos con parcela de 600 m², garaje y jardín.",
    type: PropertyType.HOUSE,
    address: "Urbanización Monte Rozas 8",
    city: "Las Rozas de Madrid",
    province: "Madrid",
    postalCode: "28231",
    latitude: 40.4925,
    longitude: -3.8738,
    sourceUrl: "https://subastas.boe.es/detalleSubasta.php?idSub=SEED-002",
    auction: {
      startDate: new Date("2026-05-20"),
      endDate: new Date("2026-06-20"),
      startingPrice: 285000,
      estimatedValue: 410000,
      status: AuctionStatus.ACTIVE,
      boeReference: "SEED-002",
    },
  },
  {
    title: "Solar urbanizable en Málaga",
    description:
      "Parcela de 450 m² en suelo urbanizable, con acceso rodado y servicios cercanos.",
    type: PropertyType.LAND,
    address: "Camino de la Huerta s/n",
    city: "Málaga",
    province: "Málaga",
    postalCode: "29010",
    latitude: 36.7213,
    longitude: -4.4214,
    sourceUrl: "https://subastas.boe.es/detalleSubasta.php?idSub=SEED-003",
    auction: {
      startDate: new Date("2026-04-01"),
      endDate: new Date("2026-05-01"),
      startingPrice: 62000,
      estimatedValue: 95000,
      status: AuctionStatus.FINISHED,
      boeReference: "SEED-003",
    },
  },
  {
    title: "Local comercial en Bilbao",
    description:
      "Local en planta baja de 110 m² con escaparate a calle principal.",
    type: PropertyType.OTHER,
    address: "Gran Vía 45",
    city: "Bilbao",
    province: "Vizcaya",
    postalCode: "48011",
    latitude: 43.263,
    longitude: -2.935,
    sourceUrl: "https://subastas.boe.es/detalleSubasta.php?idSub=SEED-004",
    auction: {
      startDate: new Date("2026-06-01"),
      endDate: new Date("2026-06-25"),
      startingPrice: 120000,
      estimatedValue: 180000,
      status: AuctionStatus.ACTIVE,
      boeReference: "SEED-004",
    },
  },
];

async function main() {
  for (const item of seedData) {
    const { auction, ...property } = item;

    await prisma.auction.upsert({
      where: { boeReference: auction.boeReference },
      create: {
        ...auction,
        property: {
          create: {
            ...property,
            images: [],
          },
        },
      },
      update: {
        ...auction,
        property: {
          update: property,
        },
      },
    });
  }

  await prisma.sourceSync.create({
    data: {
      status: SyncStatus.SUCCESS,
      totalFetched: seedData.length,
    },
  });

  console.log(`Seeded ${seedData.length} properties.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

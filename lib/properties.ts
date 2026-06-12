import { prisma } from "@/lib/db/prisma";
import { Prisma, PropertyType } from "@prisma/client";

export interface PropertyFilters {
  type?: PropertyType;
  province?: string;
  minPrice?: number;
  maxPrice?: number;
}

export async function getProperties(filters: PropertyFilters = {}) {
  const where: Prisma.PropertyWhereInput = {};

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.province) {
    where.province = {
      equals: filters.province,
      mode: "insensitive",
    };
  }

  const auctionFilter: Prisma.AuctionWhereInput = {};

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    auctionFilter.startingPrice = {};
    if (filters.minPrice !== undefined) {
      auctionFilter.startingPrice.gte = filters.minPrice;
    }
    if (filters.maxPrice !== undefined) {
      auctionFilter.startingPrice.lte = filters.maxPrice;
    }
    where.auction = { is: auctionFilter };
  }

  return prisma.property.findMany({
    where,
    include: { auction: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getPropertyById(id: string) {
  return prisma.property.findUnique({
    where: { id },
    include: { auction: true },
  });
}

export async function getProvinces() {
  const results = await prisma.property.findMany({
    select: { province: true },
    distinct: ["province"],
    orderBy: { province: "asc" },
  });

  return results.map((item) => item.province);
}

export function parsePropertyFilters(
  searchParams: URLSearchParams,
): PropertyFilters {
  const type = searchParams.get("type");
  const province = searchParams.get("province");
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");

  return {
    type:
      type && Object.values(PropertyType).includes(type as PropertyType)
        ? (type as PropertyType)
        : undefined,
    province: province || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
  };
}

export function serializeProperty(
  property: Awaited<ReturnType<typeof getProperties>>[number],
) {
  return {
    ...property,
    auction: property.auction
      ? {
          ...property.auction,
          startingPrice: property.auction.startingPrice.toNumber(),
          estimatedValue: property.auction.estimatedValue?.toNumber() ?? null,
          currentBid: property.auction.currentBid?.toNumber() ?? null,
        }
      : null,
  };
}

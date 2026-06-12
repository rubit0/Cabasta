import type { AuctionStatus, Property, PropertyType } from "@prisma/client";

export interface ExplorerProperty extends Property {
  auction: {
    id: string;
    propertyId: string;
    startDate: Date;
    endDate: Date;
    startingPrice: number;
    estimatedValue: number | null;
    currentBid: number | null;
    status: AuctionStatus;
    boeReference: string;
    createdAt: Date;
    updatedAt: Date;
  } | null;
}

export type { PropertyType };

export interface ComponentItem {
    id: number;
    name: string;
    categoryCode: string;
    categoryName: string;
    price: number;
    stock: number;
    socket?: string;
    memoryType?: string;
    ramSlots?: number;
    gpuLengthMm?: number;
    maxGpuLengthMm?: number;
    wattage?: number;
    powerDrawW?: number;
    mainImageUrl?: string;
    bundleId?: string;
    bundleName?: string;
}

export interface User {
    id: string;
    email: string;
    displayName: string;
    roles: string[];
}

export interface Order {
    id: number;
    userId: string;
    totalAmount: number;
    orderDate: string;
    status: number;
    isCustomBuild: boolean;
}

export const PERMISSIONS = {
    // Product permissions
    PRODUCT_CREATE: 'product:create',
    PRODUCT_READ: 'product:read',
    PRODUCT_UPDATE: 'product:update',
    PRODUCT_DELETE: 'product:delete',

    // Field-level product update permissions
    PRODUCT_UPDATE_NAME: 'product:update:name',
    PRODUCT_UPDATE_DESCRIPTION: 'product:update:description',
    PRODUCT_UPDATE_PRICE: 'product:update:price',
    PRODUCT_UPDATE_SKU: 'product:update:sku',
    PRODUCT_UPDATE_INVENTORY: 'product:update:inventory_quantity',
    PRODUCT_UPDATE_STATUS: 'product:update:status',
} as const;


export const ROLE_PERMISSIONS = {
    admin: [
        PERMISSIONS.PRODUCT_CREATE,
        PERMISSIONS.PRODUCT_READ,
        PERMISSIONS.PRODUCT_UPDATE,
        PERMISSIONS.PRODUCT_DELETE,
        PERMISSIONS.PRODUCT_UPDATE_NAME,
        PERMISSIONS.PRODUCT_UPDATE_DESCRIPTION,
        PERMISSIONS.PRODUCT_UPDATE_PRICE,
        PERMISSIONS.PRODUCT_UPDATE_SKU,
        PERMISSIONS.PRODUCT_UPDATE_INVENTORY,
        PERMISSIONS.PRODUCT_UPDATE_STATUS,
    ],
    sales: [
        PERMISSIONS.PRODUCT_READ,
        PERMISSIONS.PRODUCT_UPDATE_NAME,
        PERMISSIONS.PRODUCT_UPDATE_PRICE,
    ],
};

export type PermissionString = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
export type RoleName = keyof typeof ROLE_PERMISSIONS;

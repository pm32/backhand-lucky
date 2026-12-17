import { AdminRole, IAdmin } from '../models/Admin.model';

/**
 * Sanitized Admin DTO (never exposes `passwordHash`).
 */
export interface AdminDTO {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: string[];
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

/**
 * Low-stock product alert summary for the Admin dashboard.
 */
export interface LowStockAlertDTO {
  id: string;
  title: string;
  sku: string;
  stock: number;
  category: string;
}

/**
 * Admin dashboard analytics overview DTO.
 */
export interface DashboardStatsDTO {
  totalRevenue: number;
  totalOrders: number;
  paidOrders: number;
  activeCustomers: number;
  totalProducts: number;
  lowStockAlerts: LowStockAlertDTO[];
}

/**
 * ViewModel responsible for transforming Admin documents and dashboard analytics.
 */
export class AdminViewModel {
  /**
   * Strips `passwordHash` and shapes the Admin profile DTO.
   */
  static toDTO(admin: IAdmin): AdminDTO {
    return {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      permissions: admin.permissions,
      isActive: admin.isActive,
      lastLoginAt: admin.lastLoginAt?.toISOString(),
      createdAt: admin.createdAt.toISOString(),
    };
  }

  /**
   * Shapes aggregated dashboard statistics into `DashboardStatsDTO`.
   */
  static toDashboardStatsDTO(stats: DashboardStatsDTO): DashboardStatsDTO {
    return {
      totalRevenue: Math.round(stats.totalRevenue),
      totalOrders: stats.totalOrders,
      paidOrders: stats.paidOrders,
      activeCustomers: stats.activeCustomers,
      totalProducts: stats.totalProducts,
      lowStockAlerts: stats.lowStockAlerts,
    };
  }
}

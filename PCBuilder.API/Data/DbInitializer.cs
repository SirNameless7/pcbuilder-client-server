using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Models;

namespace PCBuilder.API.Data
{
    public static class DbInitializer
    {
        public static async Task SeedAsync(IServiceProvider serviceProvider)
        {
            var context = serviceProvider.GetRequiredService<PCBuilderContext>();
            var roleManager = serviceProvider.GetRequiredService<RoleManager<IdentityRole>>();
            var userManager = serviceProvider.GetRequiredService<UserManager<ApplicationUser>>();

            // Auto-migrate
            await context.Database.MigrateAsync();

            // Seed Roles
            string[] roles = new[] { "Admin", "Moderator", "Client" };
            foreach (var role in roles)
            {
                if (!await roleManager.RoleExistsAsync(role))
                {
                    await roleManager.CreateAsync(new IdentityRole(role));
                }
            }

            // Seed Users
            if (await userManager.FindByEmailAsync("admin@pcbuilder.com") == null)
            {
                var admin = new ApplicationUser { UserName = "admin", Email = "admin@pcbuilder.com", DisplayName = "Admin User" };
                var res = await userManager.CreateAsync(admin, (Environment.GetEnvironmentVariable("PCBUILDER_SEED_ADMIN_PASSWORD") ?? (Guid.NewGuid().ToString("N") + "aA1!")));
                if(!res.Succeeded) throw new Exception("Admin creation failed: " + string.Join(", ", res.Errors.Select(e => e.Description)));
                await userManager.AddToRoleAsync(admin, "Admin");
            }
            if (await userManager.FindByEmailAsync("moderator@pcbuilder.com") == null)
            {
                var mod = new ApplicationUser { UserName = "moderator", Email = "moderator@pcbuilder.com", DisplayName = "Mod User" };
                var res = await userManager.CreateAsync(mod, (Environment.GetEnvironmentVariable("PCBUILDER_SEED_MODERATOR_PASSWORD") ?? (Guid.NewGuid().ToString("N") + "aA1!")));
                if(!res.Succeeded) throw new Exception("Mod creation failed: " + string.Join(", ", res.Errors.Select(e => e.Description)));
                await userManager.AddToRoleAsync(mod, "Moderator");
            }
            if (await userManager.FindByEmailAsync("client@pcbuilder.com") == null)
            {
                var client = new ApplicationUser { UserName = "client", Email = "client@pcbuilder.com", DisplayName = "Client User" };
                var res = await userManager.CreateAsync(client, (Environment.GetEnvironmentVariable("PCBUILDER_SEED_CLIENT_PASSWORD") ?? (Guid.NewGuid().ToString("N") + "aA1!")));
                if(!res.Succeeded) throw new Exception("Client creation failed: " + string.Join(", ", res.Errors.Select(e => e.Description)));
                await userManager.AddToRoleAsync(client, "Client");
            }

            // Seed Categories
            if (!await context.Categories.AnyAsync())
            {
                context.Categories.AddRange(
                    new ComponentCategory { Code = "CPU", Name = "Processors" },
                    new ComponentCategory { Code = "MB", Name = "Motherboards" },
                    new ComponentCategory { Code = "RAM", Name = "Memory" },
                    new ComponentCategory { Code = "GPU", Name = "Graphics Cards" },
                    new ComponentCategory { Code = "CASE", Name = "Cases" },
                    new ComponentCategory { Code = "PSU", Name = "Power Supplies" },
                    new ComponentCategory { Code = "STORAGE", Name = "Storage" }
                );
                await context.SaveChangesAsync();
            }

            // Seed Components
            if (!await context.ComponentItems.AnyAsync())
            {
                var clientUser = await userManager.FindByEmailAsync("client@pcbuilder.com");

                context.ComponentItems.AddRange(
                    // CPUs
new ComponentItem { Name = "Intel Core i5-12400F", CategoryCode = "CPU", CategoryName = "Processors", Price = 15000m, Stock = 10, Socket = "LGA1700", PowerDrawW = 65, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Intel_Core_i5-12400F/Intel Core i5-12400F_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Intel_Core_i5-12400F/Intel Core i5-12400F_2.png", IsMain = false } }, Reviews = new List<Review> { new Review { UserId = clientUser!.Id, UserName = clientUser.DisplayName, Rating = 5, Comment = "Отличный процессор за свои деньги!", CreatedAt = DateTime.UtcNow } } },
new ComponentItem { Name = "Intel Core i7-13700K", CategoryCode = "CPU", CategoryName = "Processors", Price = 42000m, Stock = 5, Socket = "LGA1700", PowerDrawW = 125, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Intel_Core_i7-13700K/Intel Core i7-13700K_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Intel_Core_i7-13700K/Intel Core i7-13700K_2.png", IsMain = false } } },
new ComponentItem { Name = "AMD Ryzen 5 5600X", CategoryCode = "CPU", CategoryName = "Processors", Price = 16000m, Stock = 12, Socket = "AM4", PowerDrawW = 65, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/AMD_Ryzen_5_5600X/AMD Ryzen 5 5600X_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/AMD_Ryzen_5_5600X/AMD Ryzen 5 5600X_2.png", IsMain = false } } },
new ComponentItem { Name = "AMD Ryzen 7 5800X3D", CategoryCode = "CPU", CategoryName = "Processors", Price = 34000m, Stock = 8, Socket = "AM4", PowerDrawW = 105, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/AMD_Ryzen_7_5800X3D/AMD Ryzen 7 5800X3D_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/AMD_Ryzen_7_5800X3D/AMD Ryzen 7 5800X3D_2.png", IsMain = false } } },
new ComponentItem { Name = "AMD Ryzen 5 7600X", CategoryCode = "CPU", CategoryName = "Processors", Price = 25000m, Stock = 15, Socket = "AM5", PowerDrawW = 105, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/AMD_Ryzen_5_7600X/AMD Ryzen 5 7600X_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/AMD_Ryzen_5_7600X/AMD Ryzen 5 7600X_2.png", IsMain = false } } },

                    // MBs
new ComponentItem { Name = "MSI MAG B660M MORTAR", CategoryCode = "MB", CategoryName = "Motherboards", Price = 16000m, Stock = 5, Socket = "LGA1700", MemoryType = "DDR4", RamSlots = 4, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/MSI_MAG_B660M_MORTAR/MSI MAG B660M MORTAR_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/MSI_MAG_B660M_MORTAR/MSI MAG B660M MORTAR_2.png", IsMain = false } }, Reviews = new List<Review> { new Review { UserId = clientUser!.Id, UserName = clientUser.DisplayName, Rating = 4, Comment = "Хорошая плата", CreatedAt = DateTime.UtcNow } } },
new ComponentItem { Name = "ASUS ROG STRIX Z790-E", CategoryCode = "MB", CategoryName = "Motherboards", Price = 45000m, Stock = 2, Socket = "LGA1700", MemoryType = "DDR5", RamSlots = 4, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/ASUS_ROG_STRIX_Z790-E/ASUS ROG STRIX Z790-E_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/ASUS_ROG_STRIX_Z790-E/ASUS ROG STRIX Z790-E_2.png", IsMain = false } } },
new ComponentItem { Name = "GIGABYTE B550 AORUS ELITE", CategoryCode = "MB", CategoryName = "Motherboards", Price = 13000m, Stock = 10, Socket = "AM4", MemoryType = "DDR4", RamSlots = 4, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/GIGABYTE_B550_AORUS_ELITE/GIGABYTE B550 AORUS ELITE_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/GIGABYTE_B550_AORUS_ELITE/GIGABYTE B550 AORUS ELITE_2.png", IsMain = false } } },
new ComponentItem { Name = "ASUS TUF GAMING X570-PLUS", CategoryCode = "MB", CategoryName = "Motherboards", Price = 20000m, Stock = 6, Socket = "AM4", MemoryType = "DDR4", RamSlots = 4, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/ASUS_TUF_GAMING_X570-PLUS/ASUS TUF GAMING X570-PLUS_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/ASUS_TUF_GAMING_X570-PLUS/ASUS TUF GAMING X570-PLUS_2.png", IsMain = false } } },
new ComponentItem { Name = "MSI MAG B650 TOMAHAWK", CategoryCode = "MB", CategoryName = "Motherboards", Price = 24000m, Stock = 8, Socket = "AM5", MemoryType = "DDR5", RamSlots = 4, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/MSI_MAG_B650_TOMAHAWK/MSI MAG B650 TOMAHAWK_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/MSI_MAG_B650_TOMAHAWK/MSI MAG B650 TOMAHAWK_2.png", IsMain = false } } },

                    // RAM
new ComponentItem { Name = "Kingston FURY Beast 2x8GB DDR4 3200", CategoryCode = "RAM", CategoryName = "Memory", Price = 4500m, Stock = 30, MemoryType = "DDR4", PowerDrawW = 5, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Kingston_FURY_Beast_2x8GB_DDR4_3200/Kingston FURY Beast 2x8GB DDR4 3200_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Kingston_FURY_Beast_2x8GB_DDR4_3200/Kingston FURY Beast 2x8GB DDR4 3200_2.png", IsMain = false } } },
new ComponentItem { Name = "Corsair Vengeance LPX 2x16GB DDR4 3600", CategoryCode = "RAM", CategoryName = "Memory", Price = 8000m, Stock = 20, MemoryType = "DDR4", PowerDrawW = 6, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Corsair_Vengeance_LPX_2x16GB_DDR4_3600/Corsair Vengeance LPX 2x16GB DDR4 3600_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Corsair_Vengeance_LPX_2x16GB_DDR4_3600/Corsair Vengeance LPX 2x16GB DDR4 3600_2.png", IsMain = false } }, Reviews = new List<Review> { new Review { UserId = clientUser!.Id, UserName = clientUser.DisplayName, Rating = 5, Comment = "Топ!", CreatedAt = DateTime.UtcNow } } },
new ComponentItem { Name = "Kingston FURY Renegade 2x16GB DDR5 6000", CategoryCode = "RAM", CategoryName = "Memory", Price = 15000m, Stock = 15, MemoryType = "DDR5", PowerDrawW = 8, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Kingston_FURY_Renegade_2x16GB_DDR5_6000/Kingston FURY Renegade 2x16GB DDR5 6000_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Kingston_FURY_Renegade_2x16GB_DDR5_6000/Kingston FURY Renegade 2x16GB DDR5 6000_2.png", IsMain = false } } },
new ComponentItem { Name = "G.Skill Trident Z5 2x16GB DDR5 6400", CategoryCode = "RAM", CategoryName = "Memory", Price = 18000m, Stock = 10, MemoryType = "DDR5", PowerDrawW = 9, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/G.Skill_Trident_Z5_2x16GB_DDR5_6400/G.Skill Trident Z5 2x16GB DDR5 6400_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/G.Skill_Trident_Z5_2x16GB_DDR5_6400/G.Skill Trident Z5 2x16GB DDR5 6400_2.png", IsMain = false } } },
new ComponentItem { Name = "Crucial Pro 2x32GB DDR5 5600", CategoryCode = "RAM", CategoryName = "Memory", Price = 22000m, Stock = 5, MemoryType = "DDR5", PowerDrawW = 10, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Crucial_Pro_2x32GB_DDR5_5600/Crucial Pro 2x32GB DDR5 5600_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Crucial_Pro_2x32GB_DDR5_5600/Crucial Pro 2x32GB DDR5 5600_2.png", IsMain = false } } },

                    // GPUs
new ComponentItem { Name = "NVIDIA GeForce RTX 3060 12GB", CategoryCode = "GPU", CategoryName = "Graphics Cards", Price = 30000m, Stock = 15, GpuLengthMm = 242, PowerDrawW = 170, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/NVIDIA_GeForce_RTX_3060_12GB/NVIDIA GeForce RTX 3060 12GB_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/NVIDIA_GeForce_RTX_3060_12GB/NVIDIA GeForce RTX 3060 12GB_2.png", IsMain = false } }, Reviews = new List<Review> { new Review { UserId = clientUser!.Id, UserName = clientUser.DisplayName, Rating = 4, Comment = "Класс", CreatedAt = DateTime.UtcNow } } },
new ComponentItem { Name = "NVIDIA GeForce RTX 4070 12GB", CategoryCode = "GPU", CategoryName = "Graphics Cards", Price = 70000m, Stock = 10, GpuLengthMm = 285, PowerDrawW = 200, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/NVIDIA_GeForce_RTX_4070_12GB/NVIDIA GeForce RTX 4070 12GB_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/NVIDIA_GeForce_RTX_4070_12GB/NVIDIA GeForce RTX 4070 12GB_2.png", IsMain = false } } },
new ComponentItem { Name = "NVIDIA GeForce RTX 4090 24GB", CategoryCode = "GPU", CategoryName = "Graphics Cards", Price = 200000m, Stock = 2, GpuLengthMm = 340, PowerDrawW = 450, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/NVIDIA_GeForce_RTX_4090_24GB/NVIDIA GeForce RTX 4090 24GB_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/NVIDIA_GeForce_RTX_4090_24GB/NVIDIA GeForce RTX 4090 24GB_2.png", IsMain = false } } },
new ComponentItem { Name = "AMD Radeon RX 6700 XT 12GB", CategoryCode = "GPU", CategoryName = "Graphics Cards", Price = 35000m, Stock = 8, GpuLengthMm = 267, PowerDrawW = 230, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/AMD_Radeon_RX_6700_XT_12GB/AMD Radeon RX 6700 XT 12GB_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/AMD_Radeon_RX_6700_XT_12GB/AMD Radeon RX 6700 XT 12GB_2.png", IsMain = false } } },
new ComponentItem { Name = "AMD Radeon RX 7900 XTX 24GB", CategoryCode = "GPU", CategoryName = "Graphics Cards", Price = 110000m, Stock = 5, GpuLengthMm = 287, PowerDrawW = 355, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/AMD_Radeon_RX_7900_XTX_24GB/AMD Radeon RX 7900 XTX 24GB_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/AMD_Radeon_RX_7900_XTX_24GB/AMD Radeon RX 7900 XTX 24GB_2.png", IsMain = false } } },

                    // PSU
new ComponentItem { Name = "Deepcool PF500 500W", CategoryCode = "PSU", CategoryName = "Power Supplies", Price = 4000m, Stock = 20, Wattage = 500, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Deepcool_PF500_500W/Deepcool PF500 500W_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Deepcool_PF500_500W/Deepcool PF500 500W_2.png", IsMain = false } }, Reviews = new List<Review> { new Review { UserId = clientUser!.Id, UserName = clientUser.DisplayName, Rating = 3, Comment = "Нормально", CreatedAt = DateTime.UtcNow } } },
new ComponentItem { Name = "be quiet! System Power 10 650W", CategoryCode = "PSU", CategoryName = "Power Supplies", Price = 6500m, Stock = 15, Wattage = 650, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/be_quiet!_System_Power_10_650W/be quiet! System Power 10 650W_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/be_quiet!_System_Power_10_650W/be quiet! System Power 10 650W_2.png", IsMain = false } } },
new ComponentItem { Name = "FSP Hydro G Pro 850W", CategoryCode = "PSU", CategoryName = "Power Supplies", Price = 12000m, Stock = 10, Wattage = 850, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/FSP_Hydro_G_Pro_850W/FSP Hydro G Pro 850W_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/FSP_Hydro_G_Pro_850W/FSP Hydro G Pro 850W_2.png", IsMain = false } } },
new ComponentItem { Name = "Corsair RM1000x 1000W", CategoryCode = "PSU", CategoryName = "Power Supplies", Price = 18000m, Stock = 5, Wattage = 1000, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Corsair_RM1000x_1000W/Corsair RM1000x 1000W_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Corsair_RM1000x_1000W/Corsair RM1000x 1000W_2.png", IsMain = false } } },
new ComponentItem { Name = "ASUS ROG Thor 1200W", CategoryCode = "PSU", CategoryName = "Power Supplies", Price = 30000m, Stock = 2, Wattage = 1200, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/ASUS_ROG_Thor_1200W/ASUS ROG Thor 1200W_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/ASUS_ROG_Thor_1200W/ASUS ROG Thor 1200W_2.png", IsMain = false } } },

                    // CASE
new ComponentItem { Name = "Zalman S2", CategoryCode = "CASE", CategoryName = "Cases", Price = 3500m, Stock = 20, MaxGpuLengthMm = 330, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Zalman_S2/Zalman S2_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Zalman_S2/Zalman S2_2.png", IsMain = false } }, Reviews = new List<Review> { new Review { UserId = clientUser!.Id, UserName = clientUser.DisplayName, Rating = 5, Comment = "Просторный", CreatedAt = DateTime.UtcNow } } },
new ComponentItem { Name = "Deepcool CC560", CategoryCode = "CASE", CategoryName = "Cases", Price = 5500m, Stock = 15, MaxGpuLengthMm = 370, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Deepcool_CC560/Deepcool CC560_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Deepcool_CC560/Deepcool CC560_2.png", IsMain = false } } },
new ComponentItem { Name = "Lian Li PC-O11 Dynamic", CategoryCode = "CASE", CategoryName = "Cases", Price = 15000m, Stock = 10, MaxGpuLengthMm = 420, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Lian_Li_PC-O11_Dynamic/Lian Li PC-O11 Dynamic_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Lian_Li_PC-O11_Dynamic/Lian Li PC-O11 Dynamic_2.png", IsMain = false } } },
new ComponentItem { Name = "NZXT H510", CategoryCode = "CASE", CategoryName = "Cases", Price = 8000m, Stock = 12, MaxGpuLengthMm = 381, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/NZXT_H510/NZXT H510_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/NZXT_H510/NZXT H510_2.png", IsMain = false } } },
new ComponentItem { Name = "Fractal Design Meshify 2 Mini", CategoryCode = "CASE", CategoryName = "Cases", Price = 12000m, Stock = 8, MaxGpuLengthMm = 306, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Fractal_Design_Meshify_2_Mini/Fractal Design Meshify 2 Mini_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Fractal_Design_Meshify_2_Mini/Fractal Design Meshify 2 Mini_2.png", IsMain = false } } },

                    // STORAGE
new ComponentItem { Name = "Samsung 980 PRO 1TB M.2", CategoryCode = "STORAGE", CategoryName = "Storage", Price = 10000m, Stock = 30, PowerDrawW = 5, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Samsung_980_PRO_1TB_M.2/Samsung 980 PRO 1TB M.2_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Samsung_980_PRO_1TB_M.2/Samsung 980 PRO 1TB M.2_2.png", IsMain = false } }, Reviews = new List<Review> { new Review { UserId = clientUser!.Id, UserName = clientUser.DisplayName, Rating = 5, Comment = "Шустрый", CreatedAt = DateTime.UtcNow } } },
new ComponentItem { Name = "Kingston NV2 500GB M.2", CategoryCode = "STORAGE", CategoryName = "Storage", Price = 4000m, Stock = 40, PowerDrawW = 4, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Kingston_NV2_500GB_M.2/Kingston NV2 500GB M.2_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Kingston_NV2_500GB_M.2/Kingston NV2 500GB M.2_2.png", IsMain = false } } },
new ComponentItem { Name = "WD Blue 1TB HDD", CategoryCode = "STORAGE", CategoryName = "Storage", Price = 5000m, Stock = 25, PowerDrawW = 8, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/WD_Blue_1TB_HDD/WD Blue 1TB HDD_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/WD_Blue_1TB_HDD/WD Blue 1TB HDD_2.png", IsMain = false } } },
new ComponentItem { Name = "Crucial MX500 500GB SSD", CategoryCode = "STORAGE", CategoryName = "Storage", Price = 4500m, Stock = 20, PowerDrawW = 3, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Crucial_MX500_500GB_SSD/Crucial MX500 500GB SSD_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Crucial_MX500_500GB_SSD/Crucial MX500 500GB SSD_2.png", IsMain = false } } },
new ComponentItem { Name = "Seagate BarraCuda 2TB HDD", CategoryCode = "STORAGE", CategoryName = "Storage", Price = 6500m, Stock = 30, PowerDrawW = 9, Images = new List<ComponentImage> { new ComponentImage { ImagePath = "/images/components/Seagate_BarraCuda_2TB_HDD/Seagate BarraCuda 2TB HDD_1.png", IsMain = true }, new ComponentImage { ImagePath = "/images/components/Seagate_BarraCuda_2TB_HDD/Seagate BarraCuda 2TB HDD_2.png", IsMain = false } } }
                );
                await context.SaveChangesAsync();
            }
        }
    }
}

using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Models;

namespace PCBuilder.API.Data
{
    public class PCBuilderContext : IdentityDbContext<ApplicationUser>
    {
        public PCBuilderContext(DbContextOptions<PCBuilderContext> options) : base(options) { }

        public DbSet<ComponentItem> ComponentItems { get; set; } = null!;
        public DbSet<ComponentCategory> Categories { get; set; } = null!;
        public DbSet<ServiceItem> ServiceItems { get; set; } = null!;
        public DbSet<PcBuild> PcBuilds { get; set; } = null!;
        public DbSet<PcBuildComponent> PcBuildComponents { get; set; } = null!;
        public DbSet<Order> Orders { get; set; } = null!;
        public DbSet<OrderComponent> OrderComponents { get; set; } = null!;
        public DbSet<OrderService> OrderServices { get; set; } = null!;
        public DbSet<CompatibilityRule> CompatibilityRules { get; set; } = null!;

        public DbSet<ComponentImage> ComponentImages { get; set; } = null!;
        public DbSet<Review> Reviews { get; set; } = null!;
        public DbSet<FavoriteItem> FavoriteItems { get; set; } = null!;
        public DbSet<SupportTicket> SupportTickets { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            builder.Entity<PcBuildComponent>()
                .HasKey(bc => new { bc.PcBuildId, bc.ComponentId });

            builder.Entity<OrderComponent>()
                .HasKey(oc => new { oc.OrderId, oc.ComponentId });

            builder.Entity<OrderService>()
                .HasKey(os => new { os.OrderId, os.ServiceId });

            builder.Entity<ComponentImage>()
                .HasOne(ci => ci.Component)
                .WithMany(c => c.Images)
                .HasForeignKey(ci => ci.ComponentId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<Review>()
                .HasOne(r => r.Component)
                .WithMany(c => c.Reviews)
                .HasForeignKey(r => r.ComponentId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<Review>()
                .HasOne(r => r.User)
                .WithMany(u => u.Reviews)
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<FavoriteItem>()
                .HasOne(f => f.Component)
                .WithMany(c => c.FavoritedBy)
                .HasForeignKey(f => f.ComponentId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<FavoriteItem>()
                .HasOne(f => f.User)
                .WithMany(u => u.Favorites)
                .HasForeignKey(f => f.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}

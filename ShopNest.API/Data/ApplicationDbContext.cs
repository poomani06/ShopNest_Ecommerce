using Microsoft.EntityFrameworkCore;
using ShopNest.API.Models;

namespace ShopNest.API.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Category> Categories { get; set; }

    public DbSet<Product> Products { get; set; }

    public DbSet<User> Users { get; set; }

    public DbSet<Cart> Carts { get; set; }

    public DbSet<CartItem> CartItems { get; set; }

    public DbSet<Order> Orders { get; set; }

    public DbSet<OrderItem> OrderItems { get; set; }

    public DbSet<Payment> Payments { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Category>(entity =>
        {
            entity.HasKey(c => c.CategoryId);

            entity.Property(c => c.CategoryName)
                .IsRequired()
                .HasMaxLength(100);

            entity.HasIndex(c => c.CategoryName)
                .IsUnique();

            entity.Property(c => c.Description)
                .HasMaxLength(500);
        });

        modelBuilder.Entity<Product>(entity =>
        {
            entity.HasKey(p => p.ProductId);

            entity.Property(p => p.ProductName)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(p => p.Description)
                .HasMaxLength(500);

            entity.Property(p => p.Price)
                .HasPrecision(10, 2);

            entity.HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId);

            entity.HasIndex(p => p.ProductName);

            entity.HasIndex(p => p.CategoryId);

            entity.HasIndex(p => p.Price);
            entity.Property(p => p.Stock)
    .IsRequired()
    .HasDefaultValue(10);
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("Users");

            entity.HasKey(u => u.UserId);

            entity.Property(u => u.Name)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(u => u.Email)
                .IsRequired()
                .HasMaxLength(150);

            entity.HasIndex(u => u.Email)
                .IsUnique();

            entity.Property(u => u.PasswordHash)
                .IsRequired()
                .HasMaxLength(500);

            entity.Property(u => u.Role)
                .IsRequired()
                .HasMaxLength(20);

            entity.Property(u => u.IsActive)
                .HasDefaultValue(true);

        });

        modelBuilder.Entity<Cart>(entity =>
        {
            entity.HasKey(c => c.CartId);

            entity.HasIndex(c => c.UserId)
                .IsUnique();

            entity.HasOne(c => c.User)
                .WithOne(u => u.Cart)
                .HasForeignKey<Cart>(c => c.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<CartItem>(entity =>
        {
            entity.HasKey(ci => ci.CartItemId);

            entity.Property(ci => ci.UnitPrice)
                .HasPrecision(10, 2);

            entity.HasIndex(ci => new { ci.CartId, ci.ProductId })
                .IsUnique();

            entity.HasOne(ci => ci.Cart)
                .WithMany(c => c.Items)
                .HasForeignKey(ci => ci.CartId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(ci => ci.Product)
                .WithMany(p => p.CartItems)
                .HasForeignKey(ci => ci.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

        });

        modelBuilder.Entity<Order>(entity =>
{
    entity.HasKey(o => o.OrderId);

    entity.Property(o => o.TotalAmount)
        .HasPrecision(10, 2);

    entity.Property(o => o.OrderStatus)
        .IsRequired()
        .HasMaxLength(30);

    entity.Property(o => o.DeliveryAddress)
        .IsRequired()
        .HasMaxLength(500);

    entity.HasOne(o => o.User)
        .WithMany(u => u.Orders)
        .HasForeignKey(o => o.UserId)
        .OnDelete(DeleteBehavior.Restrict);

    entity.HasMany(o => o.Items)
        .WithOne(i => i.Order)
        .HasForeignKey(i => i.OrderId)
        .OnDelete(DeleteBehavior.Cascade);
});

modelBuilder.Entity<OrderItem>(entity =>
{
    entity.HasKey(i => i.OrderItemId);

    entity.Property(i => i.UnitPrice)
        .HasPrecision(10, 2);

    entity.HasOne(i => i.Product)
        .WithMany(p => p.OrderItems)
        .HasForeignKey(i => i.ProductId)
        .OnDelete(DeleteBehavior.Restrict);
});

modelBuilder.Entity<Payment>(entity =>
{
    entity.HasKey(p => p.PaymentId);

    entity.Property(p => p.PaymentMethod)
        .IsRequired()
        .HasMaxLength(30);

    entity.Property(p => p.PaymentStatus)
        .IsRequired()
        .HasMaxLength(30);

    entity.Property(p => p.Amount)
        .HasPrecision(10, 2);

    entity.HasOne(p => p.Order)
        .WithOne(o => o.Payment)
        .HasForeignKey<Payment>(p => p.OrderId)
        .OnDelete(DeleteBehavior.Restrict);
});
    }
}
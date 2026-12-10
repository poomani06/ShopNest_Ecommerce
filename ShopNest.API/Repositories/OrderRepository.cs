
using Microsoft.EntityFrameworkCore;
using ShopNest.API.Data;
using ShopNest.API.Models;
using ShopNest.API.Repositories.Interfaces;

namespace ShopNest.API.Repositories;

public class OrderRepository : IOrderRepository
{
    private readonly ApplicationDbContext _context;

    public OrderRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Order> CheckoutAsync(
        int userId,
        string deliveryAddress)
    {
        var cart = await _context.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (cart == null || !cart.Items.Any())
        {
            throw new InvalidOperationException(
                "Your cart is empty.");
        }

        // Validate cart before creating the order.
        foreach (var item in cart.Items)
        {
            if (item.Quantity <= 0)
            {
                throw new InvalidOperationException(
                    "Cart contains an invalid quantity.");
            }

            if (!item.Product.IsActive)
            {
                throw new InvalidOperationException(
                    $"{item.Product.ProductName} is unavailable.");
            }

            if (item.Product.Stock < item.Quantity)
            {
                throw new InvalidOperationException(
                    $"Insufficient stock for {item.Product.ProductName}.");
            }
        }

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            var order = new Order
            {
                UserId = userId,
                OrderDate = DateTime.UtcNow,
                DeliveryAddress = deliveryAddress.Trim(),
                OrderStatus = "PendingPayment",

                Items = cart.Items.Select(item =>
                    new OrderItem
                    {
                        ProductId = item.ProductId,
                        Product = item.Product,
                        Quantity = item.Quantity,

                        // Preserve the price at checkout.
                        UnitPrice = item.Product.Price
                    }).ToList()
            };

            order.TotalAmount = order.Items.Sum(
                item => item.Quantity * item.UnitPrice);

            _context.Orders.Add(order);

            await _context.SaveChangesAsync();

            // Reduce stock safely.
            // The database condition prevents stock becoming negative
            // if another checkout changes stock concurrently.
            foreach (var item in cart.Items)
            {
                var affectedRows = await _context.Products
                    .Where(p =>
                        p.ProductId == item.ProductId &&
                        p.IsActive &&
                        p.Stock >= item.Quantity)
                    .ExecuteUpdateAsync(setters =>
                        setters.SetProperty(
                            p => p.Stock,
                            p => p.Stock - item.Quantity));

                if (affectedRows != 1)
                {
                    throw new InvalidOperationException(
                        $"Insufficient stock for {item.Product.ProductName}.");
                }
            }

            // Clear the customer's cart.
            _context.CartItems.RemoveRange(cart.Items);

            cart.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // All operations succeeded.
            await transaction.CommitAsync();

            return order;
        }
        catch
        {
            // Undo order, stock and cart changes.
            await transaction.RollbackAsync();

            throw;
        }
    }
}

using Microsoft.EntityFrameworkCore;
using ShopNest.API.Data;
using ShopNest.API.Models;
using ShopNest.API.Repositories.Interfaces;

namespace ShopNest.API.Repositories;

public class CartRepository : ICartRepository
{
    private readonly ApplicationDbContext _context;

    public CartRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Cart?> GetByUserIdAsync(int userId)
    {
        return await _context.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId);
    }

    public async Task<CartItem?> GetItemAsync(
        int cartItemId,
        int userId)
    {
        return await _context.CartItems
            .Include(i => i.Product)
            .Include(i => i.Cart)
            .FirstOrDefaultAsync(i =>
                i.CartItemId == cartItemId &&
                i.Cart.UserId == userId);
    }

    public async Task<Product?> GetActiveProductAsync(int productId)
    {
        return await _context.Products
            .FirstOrDefaultAsync(p =>
                p.ProductId == productId && p.IsActive);
    }

    public async Task AddAsync(Cart cart)
    {
        await _context.Carts.AddAsync(cart);
    }

    public async Task RemoveItemAsync(CartItem item)
    {
        _context.CartItems.Remove(item);
        await Task.CompletedTask;
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }
}
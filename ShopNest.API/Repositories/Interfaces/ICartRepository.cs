using ShopNest.API.Models;

namespace ShopNest.API.Repositories.Interfaces;

public interface ICartRepository
{
    Task<Cart?> GetByUserIdAsync(int userId);

    Task<Product?> GetActiveProductAsync(int productId);

    Task AddAsync(Cart cart);

    Task SaveChangesAsync();
}
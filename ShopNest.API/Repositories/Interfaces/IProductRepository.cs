using ShopNest.API.Models;

namespace ShopNest.API.Repositories.Interfaces;

public interface IProductRepository
{
    Task<List<Product>> GetAllAsync();
    Task<Product?> GetByIdAsync(int id);
    Task AddAsync(Product product);
    void Update(Product product);
    void Delete(Product product);
    Task SaveChangesAsync();

    Task<(List<Product> Products, int TotalCount)> SearchAsync(
    string? searchTerm,
    int? categoryId,
    decimal? minPrice,
    decimal? maxPrice,
    string sortBy,
    string sortOrder,
    int pageNumber,
    int pageSize);
}
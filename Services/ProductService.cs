using ShopNest.API.DTOs.Products;
using ShopNest.API.Models;
using ShopNest.API.Repositories.Interfaces;
using ShopNest.API.Services.Interfaces;

namespace ShopNest.API.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;

    public ProductService(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
    }

    public async Task<List<ProductResponseDto>> GetAllAsync()
    {
        var products = await _productRepository.GetAllAsync();

        return products.Select(MapToDto).ToList();
    }

    public async Task<ProductResponseDto?> GetByIdAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);

        return product == null ? null : MapToDto(product);
    }

    public async Task<ProductResponseDto> CreateAsync(
        CreateProductDto dto)
    {
        var category = await _categoryRepository.GetByIdAsync(dto.CategoryId);

        if (category == null)
            throw new KeyNotFoundException("Category not found.");

        var product = new Product
        {
            ProductName = dto.ProductName.Trim(),
            Description = dto.Description,
            Price = dto.Price,
            CategoryId = dto.CategoryId,
            IsActive = true
        };

        await _productRepository.AddAsync(product);
        await _productRepository.SaveChangesAsync();

        product.Category = category;

        return MapToDto(product);
    }

    public async Task<ProductResponseDto?> UpdateAsync(
        int id, UpdateProductDto dto)
    {
        var product = await _productRepository.GetByIdAsync(id);

        if (product == null)
            return null;

        var category = await _categoryRepository.GetByIdAsync(dto.CategoryId);

        if (category == null)
            throw new KeyNotFoundException("Category not found.");

        product.ProductName = dto.ProductName.Trim();
        product.Description = dto.Description;
        product.Price = dto.Price;
        product.CategoryId = dto.CategoryId;
        product.Category = category;
        product.IsActive = dto.IsActive;

        _productRepository.Update(product);
        await _productRepository.SaveChangesAsync();

        return MapToDto(product);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);

        if (product == null)
            return false;

        _productRepository.Delete(product);
        await _productRepository.SaveChangesAsync();

        return true;
    }

    private static ProductResponseDto MapToDto(Product p)
    {
        return new ProductResponseDto
        {
            ProductId = p.ProductId,
            ProductName = p.ProductName,
            Description = p.Description,
            Price = p.Price,
            CategoryId = p.CategoryId,
            CategoryName = p.Category.CategoryName,
            IsActive = p.IsActive
        };
    }
}
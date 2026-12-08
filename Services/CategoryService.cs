using ShopNest.API.DTOs.Categories;
using ShopNest.API.Models;
using ShopNest.API.Repositories.Interfaces;
using ShopNest.API.Services.Interfaces;

namespace ShopNest.API.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _repository;

    public CategoryService(ICategoryRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<CategoryResponseDto>> GetAllAsync()
    {
        var categories = await _repository.GetAllAsync();

        return categories.Select(c => MapToDto(c)).ToList();
    }

    public async Task<CategoryResponseDto?> GetByIdAsync(int id)
    {
        var category = await _repository.GetByIdAsync(id);

        return category == null ? null : MapToDto(category);
    }

    public async Task<CategoryResponseDto> CreateAsync(
        CreateCategoryDto dto)
    {
        var existing = await _repository.GetByNameAsync(dto.CategoryName);

        if (existing != null)
            throw new InvalidOperationException(
                "A category with this name already exists.");

        var category = new Category
        {
            CategoryName = dto.CategoryName.Trim(),
            Description = dto.Description
        };

        await _repository.AddAsync(category);
        await _repository.SaveChangesAsync();

        return MapToDto(category);
    }

    public async Task<CategoryResponseDto?> UpdateAsync(
        int id, UpdateCategoryDto dto)
    {
        var category = await _repository.GetByIdAsync(id);

        if (category == null)
            return null;

        var existing = await _repository.GetByNameAsync(dto.CategoryName);

        if (existing != null && existing.CategoryId != id)
            throw new InvalidOperationException(
                "A category with this name already exists.");

        category.CategoryName = dto.CategoryName.Trim();
        category.Description = dto.Description;
        category.IsActive = dto.IsActive;

        _repository.Update(category);
        await _repository.SaveChangesAsync();

        return MapToDto(category);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var category = await _repository.GetByIdAsync(id);

        if (category == null)
            return false;

        if (await _repository.HasProductsAsync(id))
            throw new InvalidOperationException(
                "Cannot delete a category that contains products.");

        _repository.Delete(category);
        await _repository.SaveChangesAsync();

        return true;
    }

    private static CategoryResponseDto MapToDto(Category c)
    {
        return new CategoryResponseDto
        {
            CategoryId = c.CategoryId,
            CategoryName = c.CategoryName,
            Description = c.Description,
            IsActive = c.IsActive
        };
    }
}
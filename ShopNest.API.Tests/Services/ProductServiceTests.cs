using Moq;
using ShopNest.API.DTOs.Products;
using ShopNest.API.Repositories.Interfaces;
using ShopNest.API.Services;
using Xunit;

namespace ShopNest.API.Tests.Services;

public class ProductServiceTests
{
    private readonly Mock<IProductRepository> _productRepository;
    private readonly Mock<ICategoryRepository> _categoryRepository;
    private readonly ProductService _service;

    public ProductServiceTests()
    {
        _productRepository = new Mock<IProductRepository>();
        _categoryRepository = new Mock<ICategoryRepository>();

        _service = new ProductService(
            _productRepository.Object,
            _categoryRepository.Object);
    }

    [Fact]
    public async Task SearchAsync_ShouldApplyPaginationAndSortingDefaults()
    {
        _productRepository
            .Setup(r => r.SearchAsync(
                It.IsAny<string?>(),
                It.IsAny<int?>(),
                It.IsAny<decimal?>(),
                It.IsAny<decimal?>(),
                It.IsAny<string>(),
                It.IsAny<string>(),
                It.IsAny<int>(),
                It.IsAny<int>()))
            .ReturnsAsync((
                Products: new List<ShopNest.API.Models.Product>(),
                TotalCount: 0));

        var request = new ProductSearchRequestDto
        {
            PageNumber = 0,
            PageSize = 100,
            SortBy = "invalid",
            SortOrder = "DESC"
        };

        var result = await _service.SearchAsync(request);

        Assert.Equal(1, result.PageNumber);
        Assert.Equal(50, result.PageSize);
        Assert.Equal(0, result.TotalCount);
        Assert.Equal(0, result.TotalPages);

        _productRepository.Verify(r => r.SearchAsync(
            null,
            null,
            null,
            null,
            "name",
            "desc",
            1,
            50), Times.Once);
    }

    [Fact]
    public async Task SearchAsync_ShouldRejectInvalidPriceRange()
    {
        var request = new ProductSearchRequestDto
        {
            MinPrice = 5000,
            MaxPrice = 1000
        };

        var exception = await Assert.ThrowsAsync<ArgumentException>(
            () => _service.SearchAsync(request));

        Assert.Equal(
            "Minimum price cannot be greater than maximum price.",
            exception.Message);

        _productRepository.Verify(
            r => r.SearchAsync(
                It.IsAny<string?>(),
                It.IsAny<int?>(),
                It.IsAny<decimal?>(),
                It.IsAny<decimal?>(),
                It.IsAny<string>(),
                It.IsAny<string>(),
                It.IsAny<int>(),
                It.IsAny<int>()),
            Times.Never);
    }
}

using Moq;
using ShopNest.API.DTOs.Carts;
using ShopNest.API.Models;
using ShopNest.API.Repositories.Interfaces;
using ShopNest.API.Services;
using Xunit;

namespace ShopNest.API.Tests.Services;

public class CartServiceTests
{
    private readonly Mock<ICartRepository> _repositoryMock;
    private readonly CartService _service;

    public CartServiceTests()
    {
        _repositoryMock = new Mock<ICartRepository>();
        _service = new CartService(_repositoryMock.Object);
    }

    [Fact]
    public async Task AddItemAsync_ShouldRejectZeroQuantity()
    {
        var dto = new AddCartItemDto
        {
            ProductId = 1,
            Quantity = 0
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.AddItemAsync(1, dto));

        _repositoryMock.Verify(
            r => r.GetActiveProductAsync(It.IsAny<int>()),
            Times.Never);
    }

    [Fact]
    public async Task AddItemAsync_ShouldRejectUnavailableProduct()
    {
        _repositoryMock
            .Setup(r => r.GetActiveProductAsync(1))
            .ReturnsAsync((Product?)null);

        var dto = new AddCartItemDto
        {
            ProductId = 1,
            Quantity = 2
        };

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.AddItemAsync(1, dto));

        _repositoryMock.Verify(
            r => r.SaveChangesAsync(),
            Times.Never);
    }

    [Fact]
    public async Task AddItemAsync_ShouldCreateCartAndAddProduct()
    {
        var product = new Product
        {
            ProductId = 1,
            ProductName = "Laptop",
            Price = 50000,
            IsActive = true
        };

        Cart? savedCart = null;

        _repositoryMock
            .Setup(r => r.GetActiveProductAsync(1))
            .ReturnsAsync(product);

        _repositoryMock
            .Setup(r => r.GetByUserIdAsync(10))
            .ReturnsAsync(() => savedCart);

        _repositoryMock
            .Setup(r => r.AddAsync(It.IsAny<Cart>()))
            .Callback<Cart>(cart => savedCart = cart)
            .Returns(Task.CompletedTask);

        _repositoryMock
            .Setup(r => r.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        var dto = new AddCartItemDto
        {
            ProductId = 1,
            Quantity = 2
        };

        var result = await _service.AddItemAsync(10, dto);

        Assert.Single(result.Items);
        Assert.Equal(1, result.Items[0].ProductId);
        Assert.Equal("Laptop", result.Items[0].ProductName);
        Assert.Equal(2, result.Items[0].Quantity);
        Assert.Equal(50000, result.Items[0].UnitPrice);

        _repositoryMock.Verify(
            r => r.SaveChangesAsync(),
            Times.Once);
    }

    [Fact]
    public async Task GetCartAsync_ShouldReturnEmptyCartWhenNoCartExists()
    {
        _repositoryMock
            .Setup(r => r.GetByUserIdAsync(10))
            .ReturnsAsync((Cart?)null);

        var result = await _service.GetCartAsync(10);

        Assert.Empty(result.Items);
        Assert.Equal(0, result.Total);
    }
}

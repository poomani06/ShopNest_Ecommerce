
using Moq;
using ShopNest.API.DTOs.Orders;
using ShopNest.API.Models;
using ShopNest.API.Repositories.Interfaces;
using ShopNest.API.Services;
using Xunit;

namespace ShopNest.API.Tests.Services;

public class OrderServiceTests
{
    private readonly Mock<IOrderRepository> _repositoryMock;
    private readonly OrderService _service;

    public OrderServiceTests()
    {
        _repositoryMock = new Mock<IOrderRepository>();
        _service = new OrderService(_repositoryMock.Object);
    }

    [Fact]
    public async Task CheckoutAsync_ValidRequest_ReturnsOrder()
    {
        // Arrange
        var order = CreateOrder();

        _repositoryMock
            .Setup(r => r.CheckoutAsync(
                3,
                "12 Main Road, Madurai, Tamil Nadu"))
            .ReturnsAsync(order);

        var request = new CheckoutRequestDto
        {
            DeliveryAddress = "12 Main Road, Madurai, Tamil Nadu"
        };

        // Act
        var result = await _service.CheckoutAsync(3, request);

        // Assert
        Assert.Equal(1, result.OrderId);
        Assert.Equal(60000m, result.TotalAmount);
        Assert.Equal("PendingPayment", result.OrderStatus);
        Assert.Single(result.Items);
        Assert.Equal("Laptop", result.Items[0].ProductName);
        Assert.Equal(60000m, result.Items[0].Subtotal);

        _repositoryMock.Verify(
            r => r.CheckoutAsync(
                3,
                "12 Main Road, Madurai, Tamil Nadu"),
            Times.Once);
    }

    [Fact]
    public async Task CheckoutAsync_EmptyAddress_ThrowsException()
    {
        // Arrange
        var request = new CheckoutRequestDto
        {
            DeliveryAddress = "   "
        };

        // Act
        var exception = await Assert.ThrowsAsync<ArgumentException>(
            () => _service.CheckoutAsync(3, request));

        // Assert
        Assert.Equal(
            "Delivery address is required.",
            exception.Message);

        _repositoryMock.Verify(
            r => r.CheckoutAsync(
                It.IsAny<int>(),
                It.IsAny<string>()),
            Times.Never);
    }

    [Fact]
    public async Task CheckoutAsync_ShortAddress_ThrowsException()
    {
        // Arrange
        var request = new CheckoutRequestDto
        {
            DeliveryAddress = "Madurai"
        };

        // Act
        var exception = await Assert.ThrowsAsync<ArgumentException>(
            () => _service.CheckoutAsync(3, request));

        // Assert
        Assert.Equal(
            "Delivery address must contain between 10 and 500 characters.",
            exception.Message);

        _repositoryMock.Verify(
            r => r.CheckoutAsync(
                It.IsAny<int>(),
                It.IsAny<string>()),
            Times.Never);
    }

    [Fact]
    public async Task CheckoutAsync_LongAddress_ThrowsException()
    {
        // Arrange
        var request = new CheckoutRequestDto
        {
            DeliveryAddress = new string('A', 501)
        };

        // Act
        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.CheckoutAsync(3, request));

        // Assert
        _repositoryMock.Verify(
            r => r.CheckoutAsync(
                It.IsAny<int>(),
                It.IsAny<string>()),
            Times.Never);
    }

    [Fact]
    public async Task ProcessPaymentAsync_ValidMethod_ReturnsPaymentDetails()
    {
        // Arrange
        var order = CreateOrder();
        order.OrderStatus = "Confirmed";
        order.Payment = new Payment
        {
            PaymentId = 1,
            OrderId = 1,
            PaymentMethod = "UPI",
            Amount = 60000m,
            PaymentStatus = "Success"
        };

        _repositoryMock
            .Setup(r => r.ProcessPaymentAsync(3, 1, "UPI"))
            .ReturnsAsync(order);

        var request = new PaymentRequestDto
        {
            PaymentMethod = "UPI"
        };

        // Act
        var result = await _service.ProcessPaymentAsync(
            3, 1, request);

        // Assert
        Assert.Equal("Confirmed", result.OrderStatus);
        Assert.NotNull(result.Payment);
        Assert.Equal("UPI", result.Payment.PaymentMethod);
        Assert.Equal("Success", result.Payment.PaymentStatus);
        Assert.Equal(60000m, result.Payment.Amount);
    }

    [Fact]
    public async Task ProcessPaymentAsync_InvalidMethod_ThrowsException()
    {
        // Arrange
        var request = new PaymentRequestDto
        {
            PaymentMethod = "Cash"
        };

        // Act
        var exception = await Assert.ThrowsAsync<ArgumentException>(
            () => _service.ProcessPaymentAsync(3, 1, request));

        // Assert
        Assert.Equal("Choose UPI or Card.", exception.Message);

        _repositoryMock.Verify(
            r => r.ProcessPaymentAsync(
                It.IsAny<int>(),
                It.IsAny<int>(),
                It.IsAny<string>()),
            Times.Never);
    }

    [Fact]
    public async Task GetOrderHistoryAsync_ReturnsCustomerOrders()
    {
        // Arrange
        var orders = new List<Order>
        {
            CreateOrder()
        };

        _repositoryMock
            .Setup(r => r.GetOrderHistoryAsync(3))
            .ReturnsAsync(orders);

        // Act
        var result = await _service.GetOrderHistoryAsync(3);

        // Assert
        Assert.Single(result);
        Assert.Equal(1, result[0].OrderId);
        Assert.Equal(60000m, result[0].TotalAmount);
        Assert.Equal("Laptop", result[0].Items[0].ProductName);

        _repositoryMock.Verify(
            r => r.GetOrderHistoryAsync(3),
            Times.Once);
    }

    [Fact]
    public async Task GetOrderByIdAsync_OrderNotFound_ThrowsException()
    {
        // Arrange
        _repositoryMock
            .Setup(r => r.GetOrderByIdAsync(3, 99))
            .ReturnsAsync((Order?)null);

        // Act
        var exception = await Assert.ThrowsAsync<KeyNotFoundException>(
            () => _service.GetOrderByIdAsync(3, 99));

        // Assert
        Assert.Equal("Order not found.", exception.Message);
    }

    [Fact]
    public async Task CancelOrderAsync_ValidOrder_ReturnsCancelledOrder()
    {
        // Arrange
        var order = CreateOrder();
        order.OrderStatus = "Cancelled";

        _repositoryMock
            .Setup(r => r.CancelOrderAsync(3, 1))
            .ReturnsAsync(order);

        // Act
        var result = await _service.CancelOrderAsync(3, 1);

        // Assert
        Assert.Equal(1, result.OrderId);
        Assert.Equal("Cancelled", result.OrderStatus);

        _repositoryMock.Verify(
            r => r.CancelOrderAsync(3, 1),
            Times.Once);
    }

    private static Order CreateOrder()
    {
        var product = new Product
        {
            ProductId = 1,
            ProductName = "Laptop",
            Price = 60000m
        };

        return new Order
        {
            OrderId = 1,
            UserId = 3,
            TotalAmount = 60000m,
            OrderStatus = "PendingPayment",
            DeliveryAddress = "12 Main Road, Madurai, Tamil Nadu",
            Items = new List<OrderItem>
            {
                new()
                {
                    OrderItemId = 1,
                    ProductId = 1,
                    Product = product,
                    Quantity = 1,
                    UnitPrice = 60000m
                }
            }
        };
    }
}

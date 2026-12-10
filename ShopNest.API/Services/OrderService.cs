using ShopNest.API.DTOs.Orders;
using ShopNest.API.Models;
using ShopNest.API.Repositories.Interfaces;
using ShopNest.API.Services.Interfaces;

namespace ShopNest.API.Services;

public class OrderService : IOrderService
{
    private readonly IOrderRepository _repository;

    public OrderService(IOrderRepository repository)
    {
        _repository = repository;
    }

    public async Task<OrderResponseDto> CheckoutAsync(
        int userId,
        CheckoutRequestDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.DeliveryAddress))
            throw new ArgumentException(
                "Delivery address is required.");

        if (dto.DeliveryAddress.Trim().Length < 10 ||
            dto.DeliveryAddress.Trim().Length > 500)
        {
            throw new ArgumentException(
                "Delivery address must contain between 10 and 500 characters.");
        }

        var order = await _repository.CheckoutAsync(
            userId,
            dto.DeliveryAddress);

        return MapOrder(order);
    }

    public async Task<OrderResponseDto> ProcessPaymentAsync(
        int userId,
        int orderId,
        PaymentRequestDto dto)
    {
        if (dto.PaymentMethod != "UPI" &&
            dto.PaymentMethod != "Card")
        {
            throw new ArgumentException(
                "Choose UPI or Card.");
        }

        var order = await _repository.ProcessPaymentAsync(
            userId,
            orderId,
            dto.PaymentMethod);

        return MapOrder(order);
    }

    public async Task<List<OrderResponseDto>> GetOrderHistoryAsync(
        int userId)
    {
        var orders = await _repository.GetOrderHistoryAsync(userId);

        return orders.Select(MapOrder).ToList();
    }

    public async Task<OrderResponseDto> GetOrderByIdAsync(
        int userId,
        int orderId)
    {
        var order = await _repository.GetOrderByIdAsync(
            userId,
            orderId);

        if (order == null)
            throw new KeyNotFoundException("Order not found.");

        return MapOrder(order);
    }

    public async Task<OrderResponseDto> CancelOrderAsync(
        int userId,
        int orderId)
    {
        var order = await _repository.CancelOrderAsync(
            userId,
            orderId);

        return MapOrder(order);
    }

    private static OrderResponseDto MapOrder(Order order)
    {
        return new OrderResponseDto
        {
            OrderId = order.OrderId,
            OrderDate = order.OrderDate,
            TotalAmount = order.TotalAmount,
            OrderStatus = order.OrderStatus,
            DeliveryAddress = order.DeliveryAddress,

            Items = order.Items.Select(item =>
                new OrderItemResponseDto
                {
                    OrderItemId = item.OrderItemId,
                    ProductId = item.ProductId,
                    ProductName = item.Product.ProductName,
                    Quantity = item.Quantity,
                    UnitPrice = item.UnitPrice
                }).ToList(),

            Payment = order.Payment == null
                ? null
                : new PaymentResponseDto
                {
                    PaymentId = order.Payment.PaymentId,
                    PaymentMethod = order.Payment.PaymentMethod,
                    Amount = order.Payment.Amount,
                    PaymentStatus = order.Payment.PaymentStatus
                }
        };
    }
}
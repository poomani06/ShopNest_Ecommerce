
using ShopNest.API.DTOs.Orders;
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
        {
            throw new ArgumentException(
                "Delivery address is required.");
        }

        if (dto.DeliveryAddress.Trim().Length < 10 ||
            dto.DeliveryAddress.Trim().Length > 500)
        {
            throw new ArgumentException(
                "Delivery address must contain between 10 and 500 characters.");
        }

        var order = await _repository.CheckoutAsync(
            userId,
            dto.DeliveryAddress);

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
                }).ToList()
        };
    }
}

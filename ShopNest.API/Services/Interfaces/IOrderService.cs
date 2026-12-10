using ShopNest.API.DTOs.Orders;

namespace ShopNest.API.Services.Interfaces;

public interface IOrderService
{
    Task<OrderResponseDto> CheckoutAsync(
        int userId,
        CheckoutRequestDto dto);

    Task<OrderResponseDto> ProcessPaymentAsync(
        int userId,
        int orderId,
        PaymentRequestDto dto);

    Task<List<OrderResponseDto>> GetOrderHistoryAsync(
        int userId);

    Task<OrderResponseDto> GetOrderByIdAsync(
        int userId,
        int orderId);

    Task<OrderResponseDto> CancelOrderAsync(
        int userId,
        int orderId);
}
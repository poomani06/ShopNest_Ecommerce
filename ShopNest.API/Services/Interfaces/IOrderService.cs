
using ShopNest.API.DTOs.Orders;

namespace ShopNest.API.Services.Interfaces;

public interface IOrderService
{
    Task<OrderResponseDto> CheckoutAsync(
        int userId,
        CheckoutRequestDto dto);
}

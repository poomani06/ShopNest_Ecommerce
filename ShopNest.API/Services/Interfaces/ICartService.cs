using ShopNest.API.DTOs.Carts;

namespace ShopNest.API.Services.Interfaces;

public interface ICartService
{
    Task<CartResponseDto> GetCartAsync(int userId);

    Task<CartResponseDto> AddItemAsync(
        int userId,
        AddCartItemDto dto);
}
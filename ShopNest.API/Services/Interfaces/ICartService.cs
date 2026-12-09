using ShopNest.API.DTOs.Carts;

namespace ShopNest.API.Services.Interfaces;

public interface ICartService
{
    Task<CartResponseDto> GetCartAsync(int userId);

    Task<CartResponseDto> AddItemAsync(
        int userId,
        AddCartItemDto dto);

    Task<CartResponseDto> UpdateItemAsync(
        int userId,
        int cartItemId,
        UpdateCartItemDto dto);

    Task<CartResponseDto> RemoveItemAsync(
        int userId,
        int cartItemId);
}
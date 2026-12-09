using ShopNest.API.DTOs.Carts;
using ShopNest.API.Models;
using ShopNest.API.Repositories.Interfaces;
using ShopNest.API.Services.Interfaces;

namespace ShopNest.API.Services;

public class CartService : ICartService
{
    private readonly ICartRepository _cartRepository;

    public CartService(ICartRepository cartRepository)
    {
        _cartRepository = cartRepository;
    }

    public async Task<CartResponseDto> GetCartAsync(int userId)
    {
        var cart = await _cartRepository.GetByUserIdAsync(userId);

        return cart == null
            ? new CartResponseDto()
            : MapCart(cart);
    }

    public async Task<CartResponseDto> AddItemAsync(
        int userId,
        AddCartItemDto dto)
    {
        if (dto.Quantity <= 0)
        {
            throw new ArgumentException(
                "Quantity must be greater than zero.");
        }

        var product = await _cartRepository
            .GetActiveProductAsync(dto.ProductId);

        if (product == null)
        {
            throw new InvalidOperationException(
                "Product is unavailable.");
        }

        var cart = await _cartRepository.GetByUserIdAsync(userId);

        if (cart == null)
        {
            cart = new Cart
            {
                UserId = userId
            };

            await _cartRepository.AddAsync(cart);
        }

        var existingItem = cart.Items.FirstOrDefault(
            item => item.ProductId == dto.ProductId);

        if (existingItem != null)
        {
            existingItem.Quantity += dto.Quantity;
        }
        else
        {
            cart.Items.Add(new CartItem
            {
                ProductId = product.ProductId,
                Product = product,
                Quantity = dto.Quantity,
                UnitPrice = product.Price
            });
        }

        cart.UpdatedAt = DateTime.UtcNow;

        await _cartRepository.SaveChangesAsync();

        var updatedCart =
            await _cartRepository.GetByUserIdAsync(userId);

        return updatedCart == null
            ? new CartResponseDto()
            : MapCart(updatedCart);
    }

    private static CartResponseDto MapCart(Cart cart)
    {
        return new CartResponseDto
        {
            CartId = cart.CartId,

            Items = cart.Items.Select(item =>
                new CartItemResponseDto
                {
                    CartItemId = item.CartItemId,
                    ProductId = item.ProductId,
                    ProductName = item.Product.ProductName,
                    Quantity = item.Quantity,
                    UnitPrice = item.UnitPrice
                }).ToList()
        };
    }
}
using ShopNest.API.DTOs.Carts;
using ShopNest.API.Models;
using ShopNest.API.Repositories.Interfaces;
using ShopNest.API.Services.Interfaces;

namespace ShopNest.API.Services;

public class CartService : ICartService
{
    private readonly ICartRepository _repository;

    public CartService(ICartRepository repository)
    {
        _repository = repository;
    }

    public async Task<CartResponseDto> GetCartAsync(int userId)
    {
        var cart = await _repository.GetByUserIdAsync(userId);

        return cart == null
            ? new CartResponseDto()
            : MapCart(cart);
    }

    public async Task<CartResponseDto> AddItemAsync(
        int userId,
        AddCartItemDto dto)
    {
        if (dto.Quantity <= 0)
            throw new ArgumentException("Quantity must be positive.");

        var product = await _repository
            .GetActiveProductAsync(dto.ProductId);

        if (product == null)
            throw new InvalidOperationException("Product is unavailable.");

        var cart = await _repository.GetByUserIdAsync(userId);

        if (cart == null)
        {
            cart = new Cart { UserId = userId };
            await _repository.AddAsync(cart);
        }

        var item = cart.Items.FirstOrDefault(
            i => i.ProductId == dto.ProductId);

        var requestedQuantity = (item?.Quantity ?? 0) + dto.Quantity;

        ValidateStock(product, requestedQuantity);

        if (item == null)
        {
            cart.Items.Add(new CartItem
            {
                ProductId = product.ProductId,
                Product = product,
                Quantity = dto.Quantity,
                UnitPrice = product.Price
            });
        }
        else
        {
            item.Quantity = requestedQuantity;
        }

        cart.UpdatedAt = DateTime.UtcNow;

        await _repository.SaveChangesAsync();

        var updatedCart = await _repository.GetByUserIdAsync(userId);

        return MapCart(updatedCart!);
    }

    public async Task<CartResponseDto> UpdateItemAsync(
        int userId,
        int cartItemId,
        UpdateCartItemDto dto)
    {
        if (dto.Quantity <= 0)
            throw new ArgumentException("Quantity must be positive.");

        var item = await _repository.GetItemAsync(cartItemId, userId);

        if (item == null)
            throw new InvalidOperationException("Cart item not found.");

        ValidateStock(item.Product, dto.Quantity);

        item.Quantity = dto.Quantity;
        item.Cart.UpdatedAt = DateTime.UtcNow;

        await _repository.SaveChangesAsync();

        var cart = await _repository.GetByUserIdAsync(userId);

        return MapCart(cart!);
    }

    public async Task<CartResponseDto> RemoveItemAsync(
        int userId,
        int cartItemId)
    {
        var item = await _repository.GetItemAsync(cartItemId, userId);

        if (item == null)
            throw new InvalidOperationException("Cart item not found.");

        await _repository.RemoveItemAsync(item);
        item.Cart.UpdatedAt = DateTime.UtcNow;

        await _repository.SaveChangesAsync();

        var cart = await _repository.GetByUserIdAsync(userId);

        return cart == null
            ? new CartResponseDto()
            : MapCart(cart);
    }

    private static void ValidateStock(Product product, int quantity)
    {
        if (quantity > product.Stock)
            throw new InvalidOperationException(
                $"Only {product.Stock} units are available.");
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
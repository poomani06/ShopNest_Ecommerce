using System.ComponentModel.DataAnnotations;

namespace ShopNest.API.DTOs.Carts;

public class UpdateCartItemDto
{
    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }
}
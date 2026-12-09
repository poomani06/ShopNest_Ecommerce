using System.ComponentModel.DataAnnotations;

namespace ShopNest.API.DTOs.Carts;

public class AddCartItemDto
{
    [Required]
    [Range(1, int.MaxValue)]
    public int ProductId { get; set; }

    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }
}

using System.ComponentModel.DataAnnotations;

namespace ShopNest.API.DTOs.Orders;

public class CheckoutRequestDto
{
    [Required]
    [StringLength(500, MinimumLength = 10)]
    public string DeliveryAddress { get; set; } = string.Empty;
}

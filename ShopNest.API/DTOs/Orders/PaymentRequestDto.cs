using System.ComponentModel.DataAnnotations;

namespace ShopNest.API.DTOs.Orders;

public class PaymentRequestDto
{
    [Required]
    [RegularExpression("^(UPI|Card)$",
        ErrorMessage = "Payment method must be UPI or Card.")]
    public string PaymentMethod { get; set; } = string.Empty;
}
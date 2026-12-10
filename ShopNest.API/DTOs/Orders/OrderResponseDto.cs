
namespace ShopNest.API.DTOs.Orders;

public class OrderResponseDto
{
    public int OrderId { get; set; }

    public DateTime OrderDate { get; set; }

    public decimal TotalAmount { get; set; }

    public string OrderStatus { get; set; } = string.Empty;

    public string DeliveryAddress { get; set; } = string.Empty;

    public List<OrderItemResponseDto> Items { get; set; } = new();

    public PaymentResponseDto? Payment { get; set; }
}

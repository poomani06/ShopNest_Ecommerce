namespace ShopNest.API.DTOs.Products;

public class UpdateProductDto
{
    public string ProductName { get; set; } = string.Empty;

    public string? Description { get; set; }

    public decimal Price { get; set; }

    public int CategoryId { get; set; }

    public bool IsActive { get; set; }
}
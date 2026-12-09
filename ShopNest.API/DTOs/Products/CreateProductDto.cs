namespace ShopNest.API.DTOs.Products;

public class CreateProductDto
{
    public string ProductName { get; set; } = string.Empty;

    public string? Description { get; set; }

    public decimal Price { get; set; }

    public int CategoryId { get; set; }
}
namespace ShopNest.API.Models;

public class Category
{
    public int CategoryId { get; set; }

    public string CategoryName { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsActive { get; set; } = true;

    // One category can have many products
    public ICollection<Product> Products { get; set; }
        = new List<Product>();
}
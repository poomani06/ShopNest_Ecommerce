namespace ShopNest.API.DTOs.Products;

public class PagedProductResponseDto
{
    public List<ProductResponseDto> Products { get; set; } = [];

    public int TotalCount { get; set; }

    public int PageNumber { get; set; }

    public int PageSize { get; set; }

    public int TotalPages { get; set; }
}
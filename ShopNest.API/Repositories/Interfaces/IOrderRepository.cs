
using ShopNest.API.Models;

namespace ShopNest.API.Repositories.Interfaces;

public interface IOrderRepository
{
    Task<Order> CheckoutAsync(
        int userId,
        string deliveryAddress);
}

using ShopNest.API.Models;

namespace ShopNest.API.Repositories.Interfaces;

public interface IOrderRepository
{
    Task<Order> CheckoutAsync(
        int userId,
        string deliveryAddress);

    Task<Order> ProcessPaymentAsync(
        int userId,
        int orderId,
        string paymentMethod);

    Task<List<Order>> GetOrderHistoryAsync(int userId);

    Task<Order?> GetOrderByIdAsync(
        int userId,
        int orderId);

    Task<Order> CancelOrderAsync(
        int userId,
        int orderId);
}
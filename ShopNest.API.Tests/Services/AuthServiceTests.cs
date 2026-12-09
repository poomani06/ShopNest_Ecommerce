
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Moq;
using ShopNest.API.DTOs.Auth;
using ShopNest.API.Models;
using ShopNest.API.Repositories.Interfaces;
using ShopNest.API.Services;
using Xunit;


namespace ShopNest.API.Tests.Services;

public class AuthServiceTests
{
    private readonly Mock<IUserRepository> _repository = new();
    private readonly PasswordHasher<User> _hasher = new();
    private readonly IConfiguration _configuration;
    private readonly AuthService _service;

    public AuthServiceTests()
    {
        var settings = new Dictionary<string, string?>
        {
            ["Jwt:Key"] = "ThisIsADevelopmentSecretKeyAtLeast32BytesLong!",
            ["Jwt:Issuer"] = "ShopNest.API",
            ["Jwt:Audience"] = "ShopNest.Client",
            ["Jwt:ExpiryMinutes"] = "60"
        };

        _configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(settings)
            .Build();

        _service = new AuthService(
            _repository.Object,
            _hasher,
            _configuration);
    }

    [Fact]
    public async Task RegisterAsync_ShouldCreateCustomerWithHashedPassword()
    {
        _repository
            .Setup(r => r.GetByEmailAsync("customer@test.com"))
            .ReturnsAsync((User?)null);

        User? savedUser = null;

        _repository
            .Setup(r => r.AddAsync(It.IsAny<User>()))
            .Callback<User>(user => savedUser = user)
            .Returns(Task.CompletedTask);

        _repository
            .Setup(r => r.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        var result = await _service.RegisterAsync(new RegisterDto
        {
            Name = "Test Customer",
            Email = "customer@test.com",
            Password = "Password123!"
        });

        Assert.Equal("Customer", result.Role);
        Assert.NotNull(savedUser);
        Assert.NotEqual("Password123!", savedUser.PasswordHash);

        Assert.Equal(
            PasswordVerificationResult.Success,
            _hasher.VerifyHashedPassword(
                savedUser,
                savedUser.PasswordHash,
                "Password123!"));

        _repository.Verify(r => r.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task RegisterAsync_ShouldRejectDuplicateEmail()
    {
        _repository
            .Setup(r => r.GetByEmailAsync("customer@test.com"))
            .ReturnsAsync(new User
            {
                UserId = 1,
                Email = "customer@test.com"
            });

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            _service.RegisterAsync(new RegisterDto
            {
                Name = "Another Customer",
                Email = "customer@test.com",
                Password = "Password123!"
            }));

        _repository.Verify(
            r => r.AddAsync(It.IsAny<User>()),
            Times.Never);
    }

    [Fact]
    public async Task LoginAsync_ShouldReturnJwtForValidCredentials()
    {
        var user = new User
        {
            UserId = 1,
            Name = "Test Customer",
            Email = "customer@test.com",
            Role = "Customer",
            IsActive = true
        };

        user.PasswordHash = _hasher.HashPassword(user, "Password123!");

        _repository
            .Setup(r => r.GetByEmailAsync("customer@test.com"))
            .ReturnsAsync(user);

        var result = await _service.LoginAsync(new LoginDto
        {
            Email = "customer@test.com",
            Password = "Password123!"
        });

        Assert.False(string.IsNullOrWhiteSpace(result.Token));
        Assert.Equal("Customer", result.User.Role);
    }

    [Fact]
    public async Task LoginAsync_ShouldRejectInvalidPassword()
    {
        var user = new User
        {
            UserId = 1,
            Email = "customer@test.com",
            IsActive = true
        };

        user.PasswordHash = _hasher.HashPassword(user, "CorrectPassword123!");

        _repository
            .Setup(r => r.GetByEmailAsync("customer@test.com"))
            .ReturnsAsync(user);

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.LoginAsync(new LoginDto
            {
                Email = "customer@test.com",
                Password = "WrongPassword123!"
            }));
    }
}
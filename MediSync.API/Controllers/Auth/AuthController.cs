using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using MediSync.API.DTOs.Auth;
using MediSync.API.Models.Auth;
using MediSync.API.Models.Common;
using MediSync.API.Services.Auth;
using Microsoft.EntityFrameworkCore;

namespace MediSync.API.Controllers.Auth;

[ApiController]
[Route("api/auth")]
[Produces("application/json")]
public class AuthController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly RoleManager<IdentityRole<Guid>> _roleManager;
    private readonly IJwtService _jwtService;
    private readonly IConfiguration _config;
    private readonly MediSync.API.Data.MediSyncDbContext _db;

    public AuthController(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        RoleManager<IdentityRole<Guid>> roleManager,
        IJwtService jwtService,
        IConfiguration config,
        MediSync.API.Data.MediSyncDbContext db)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _roleManager = roleManager;
        _jwtService = jwtService;
        _config = config;
        _db = db;
    }

    /// <summary>Login with email and password</summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(ApiResponse<AuthResponseDto>), 200)]
    [ProducesResponseType(401)]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var user = await _userManager.FindByEmailAsync(dto.Email);
        if (user == null || !user.IsActive)
            return Unauthorized(ApiResponse<object>.Fail("Invalid credentials."));

        var result = await _signInManager.CheckPasswordSignInAsync(user, dto.Password, false);
        if (!result.Succeeded)
            return Unauthorized(ApiResponse<object>.Fail("Invalid credentials."));

        var roles = await _userManager.GetRolesAsync(user);
        var accessToken = _jwtService.GenerateAccessToken(user, roles);
        var refreshToken = _jwtService.GenerateRefreshToken();

        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(int.Parse(_config["JwtSettings:RefreshTokenExpiryDays"]!));
        await _userManager.UpdateAsync(user);

        var response = new AuthResponseDto
        {
            Token = accessToken,
            RefreshToken = refreshToken,
            Expiry = DateTime.UtcNow.AddMinutes(double.Parse(_config["JwtSettings:ExpiryMinutes"]!)),
            User = new UserDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email!,
                Role = roles.FirstOrDefault() ?? "",
                ProfilePicture = user.ProfilePicture
            }
        };

        return Ok(ApiResponse<AuthResponseDto>.Ok(response, "Login successful."));
    }

    /// <summary>Register a new user</summary>
    [HttpPost("register")]
    [ProducesResponseType(typeof(ApiResponse<AuthResponseDto>), 201)]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        if (!await _roleManager.RoleExistsAsync(dto.Role))
            return BadRequest(ApiResponse<object>.Fail($"Role '{dto.Role}' does not exist."));

        var existing = await _userManager.FindByEmailAsync(dto.Email);
        if (existing != null)
            return Conflict(ApiResponse<object>.Fail("Email is already registered."));

        var user = new ApplicationUser
        {
            UserName = dto.Email,
            Email = dto.Email,
            FullName = dto.FullName,
            EmailConfirmed = true
        };

        var result = await _userManager.CreateAsync(user, dto.Password);
        if (!result.Succeeded)
        {
            var errors = result.Errors.Select(e => e.Description).ToList();
            return BadRequest(ApiResponse<object>.Fail("Registration failed.", errors));
        }

        await _userManager.AddToRoleAsync(user, dto.Role);

        var roles = await _userManager.GetRolesAsync(user);
        var accessToken = _jwtService.GenerateAccessToken(user, roles);
        var refreshToken = _jwtService.GenerateRefreshToken();

        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(int.Parse(_config["JwtSettings:RefreshTokenExpiryDays"]!));
        await _userManager.UpdateAsync(user);

        var response = new AuthResponseDto
        {
            Token = accessToken,
            RefreshToken = refreshToken,
            Expiry = DateTime.UtcNow.AddMinutes(double.Parse(_config["JwtSettings:ExpiryMinutes"]!)),
            User = new UserDto { Id = user.Id, FullName = user.FullName, Email = user.Email!, Role = roles.FirstOrDefault() ?? "" }
        };

        return CreatedAtAction(nameof(Login), ApiResponse<AuthResponseDto>.Ok(response, "Registration successful."));
    }

    /// <summary>Refresh access token</summary>
    [HttpPost("refresh-token")]
    public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenDto dto)
    {
        var user = _userManager.Users.FirstOrDefault(u => u.RefreshToken == dto.RefreshToken);
        if (user == null || user.RefreshTokenExpiry < DateTime.UtcNow)
            return Unauthorized(ApiResponse<object>.Fail("Invalid or expired refresh token."));

        var roles = await _userManager.GetRolesAsync(user);
        var newAccessToken = _jwtService.GenerateAccessToken(user, roles);
        var newRefreshToken = _jwtService.GenerateRefreshToken();

        user.RefreshToken = newRefreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(int.Parse(_config["JwtSettings:RefreshTokenExpiryDays"]!));
        await _userManager.UpdateAsync(user);

        return Ok(ApiResponse<object>.Ok(new { token = newAccessToken, refreshToken = newRefreshToken }, "Token refreshed."));
    }

    /// <summary>Get current user profile</summary>
    [HttpGet("me")]
    [Microsoft.AspNetCore.Authorization.Authorize]
    public async Task<IActionResult> Me()
    {
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (userId == null) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null) return NotFound();

        var roles = await _userManager.GetRolesAsync(user);
        var userDto = new UserDto { Id = user.Id, FullName = user.FullName, Email = user.Email!, Role = roles.FirstOrDefault() ?? "", ProfilePicture = user.ProfilePicture };
        return Ok(ApiResponse<UserDto>.Ok(userDto));
    }
    /// <summary>Change the logged-in user's own password</summary>
    [HttpPost("change-password")]
    [Microsoft.AspNetCore.Authorization.Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
    {
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        var user = await _userManager.FindByIdAsync(userId!);
        if (user == null) return Unauthorized();

        var result = await _userManager.ChangePasswordAsync(user, dto.CurrentPassword, dto.NewPassword);
        if (!result.Succeeded)
        {
            var errors = result.Errors.Select(e => e.Description).ToList();
            return BadRequest(ApiResponse<object>.Fail("Password change failed.", errors));
        }

        return Ok(ApiResponse<object>.Ok(null!, "Password changed successfully."));
    }

    /// <summary>Reset a user's password (Admin only)</summary>
    [HttpPost("reset-password")]
    [Microsoft.AspNetCore.Authorization.Authorize(Roles = "Admin")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
    {
        var user = await _userManager.FindByIdAsync(dto.UserId.ToString());
        if (user == null)
        {
            // Auto-heal missing identity user if the Staff/Doctor exists in the database
            var staff = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.FirstOrDefaultAsync(_db.Staff.Include(s => s.Department), s => s.UserId == dto.UserId);
            var doctor = staff == null ? await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.FirstOrDefaultAsync(_db.Doctors.Include(d => d.Department), d => d.UserId == dto.UserId) : null;
            
            if (staff != null || doctor != null)
            {
                var email = staff?.Email ?? doctor?.Email;
                var firstName = staff?.FirstName ?? doctor?.FirstName;
                var lastName = staff?.LastName ?? doctor?.LastName;
                var role = staff?.Department?.SystemRole ?? doctor?.Department?.SystemRole ?? (doctor != null ? "Doctor" : "Staff");

                if (!string.IsNullOrEmpty(email))
                {
                    var existingUser = await _userManager.FindByEmailAsync(email);
                    if (existingUser != null)
                    {
                        // Fix the broken link
                        if (staff != null) staff.UserId = existingUser.Id;
                        if (doctor != null) doctor.UserId = existingUser.Id;
                        await _db.SaveChangesAsync();
                        
                        user = existingUser;
                    }
                }

                if (user == null)
                {
                    var userName = email ?? $"{firstName?.ToLower()}.{lastName?.ToLower()}{new Random().Next(1000, 9999)}";
                    
                    user = new ApplicationUser
                    {
                        Id = dto.UserId,
                        UserName = userName,
                        Email = email ?? $"{userName}@medisync.local",
                        FullName = $"{firstName} {lastName}",
                        IsActive = true
                    };

                    var createResult = await _userManager.CreateAsync(user, dto.NewPassword);
                    if (!createResult.Succeeded)
                    {
                        return BadRequest(ApiResponse<object>.Fail("Failed to auto-create missing user.", createResult.Errors.Select(e => e.Description).ToList()));
                    }

                    if (!string.IsNullOrEmpty(role))
                    {
                        if (!await _roleManager.RoleExistsAsync(role))
                            await _roleManager.CreateAsync(new IdentityRole<Guid>(role));
                        await _userManager.AddToRoleAsync(user, role);
                    }
                    
                    return Ok(ApiResponse<object>.Ok(null!, "User account auto-created and password set successfully."));
                }
            }

            if (user == null)
                return NotFound(ApiResponse<object>.Fail($"No user found with ID '{dto.UserId}'."));
        }

        var token = await _userManager.GeneratePasswordResetTokenAsync(user);
        var result = await _userManager.ResetPasswordAsync(user, token, dto.NewPassword);

        if (!result.Succeeded)
        {
            var errors = result.Errors.Select(e => e.Description).ToList();
            return BadRequest(ApiResponse<object>.Fail("Password reset failed.", errors));
        }

        return Ok(ApiResponse<object>.Ok(null!, "Password has been reset successfully."));
    }
}

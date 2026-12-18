using Microsoft.AspNetCore.Mvc;
using Jarvis.Api.Models;
using Jarvis.Api.Services;

namespace Jarvis.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly DataStore _store;
    private readonly AuthService _auth;

    public AuthController(DataStore store, AuthService auth)
    {
        _store = store;
        _auth = auth;
    }

    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest? body)
    {
        if (string.IsNullOrWhiteSpace(body?.Email) || string.IsNullOrWhiteSpace(body.Password))
        {
            return BadRequest(new { error = "email and password are required" });
        }

        var user = _store.FindUserByEmail(body.Email);
        // Demo only: passwords are stored in plain text in db.json.
        // Production must hash passwords (Identity/BCrypt/Argon2).
        if (user is null || user.Password != body.Password)
        {
            return Unauthorized(new { error = "Invalid email or password" });
        }

        return Ok(new
        {
            token = _auth.IssueToken(user),
            tokenType = "Bearer",
            expiresInSeconds = _auth.TokenTtlSeconds,
            user = PublicUser.From(user)
        });
    }
}

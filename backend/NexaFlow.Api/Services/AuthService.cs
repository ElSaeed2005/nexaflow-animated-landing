using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Jarvis.Api.Models;

namespace Jarvis.Api.Services;

/// <summary>
/// HMAC-SHA256 signed tokens (JWT-shaped), zero external packages:
/// token = base64url(header).base64url(payload).base64url(signature).
/// In production use ASP.NET Core Identity + the JwtBearer handler with a
/// strong secret from environment variables / a secret store.
/// </summary>
public sealed class AuthService
{
    private readonly byte[] _key;

    public int TokenTtlSeconds { get; }

    public AuthService(IConfiguration configuration)
    {
        // Environment variable wins, then appsettings (demo key, clearly marked).
        var secret = Environment.GetEnvironmentVariable("JWT_SECRET")
            ?? configuration["Auth:SigningKey"]
            ?? "jarvis-demo-secret-change-me";
        _key = Encoding.UTF8.GetBytes(secret);
        TokenTtlSeconds = configuration.GetValue("Auth:TokenTtlSeconds", 3600);
    }

    public string IssueToken(User user)
    {
        var header = Base64UrlEncode(JsonSerializer.SerializeToUtf8Bytes(
            new Dictionary<string, string> { ["alg"] = "HS256", ["typ"] = "JWT" }));
        var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        var payload = Base64UrlEncode(JsonSerializer.SerializeToUtf8Bytes(new
        {
            sub = user.Id,
            email = user.Email,
            name = user.Name,
            role = user.Role,
            workspaceId = user.WorkspaceId,
            iat = now,
            exp = now + TokenTtlSeconds
        }));
        var signature = Sign($"{header}.{payload}");
        return $"{header}.{payload}.{signature}";
    }

    /// <summary>Returns the claims if the token is valid and unexpired, otherwise null.</summary>
    public TokenClaims? VerifyToken(string? token)
    {
        if (string.IsNullOrWhiteSpace(token)) return null;
        var parts = token.Split('.');
        if (parts.Length != 3) return null;

        var expected = Sign($"{parts[0]}.{parts[1]}");
        // Constant-time comparison to avoid timing attacks.
        var a = Encoding.UTF8.GetBytes(parts[2]);
        var b = Encoding.UTF8.GetBytes(expected);
        if (a.Length != b.Length || !CryptographicOperations.FixedTimeEquals(a, b)) return null;

        try
        {
            var json = Encoding.UTF8.GetString(Base64UrlDecode(parts[1]));
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;
            var exp = root.GetProperty("exp").GetInt64();
            if (exp < DateTimeOffset.UtcNow.ToUnixTimeSeconds()) return null;
            return new TokenClaims(
                root.GetProperty("sub").GetString() ?? "",
                root.GetProperty("email").GetString() ?? "",
                root.GetProperty("name").GetString() ?? "",
                root.GetProperty("role").GetString() ?? "",
                root.GetProperty("workspaceId").GetString() ?? "",
                root.GetProperty("iat").GetInt64(),
                exp);
        }
        catch
        {
            return null;
        }
    }

    /// <summary>Extracts "Bearer &lt;token&gt;" from the Authorization header.</summary>
    public static string? BearerToken(HttpRequest request)
    {
        var header = request.Headers.Authorization.ToString();
        const string prefix = "Bearer ";
        return header.StartsWith(prefix, StringComparison.OrdinalIgnoreCase)
            ? header[prefix.Length..].Trim()
            : null;
    }

    private string Sign(string data)
    {
        using var hmac = new HMACSHA256(_key);
        return Base64UrlEncode(hmac.ComputeHash(Encoding.UTF8.GetBytes(data)));
    }

    private static string Base64UrlEncode(byte[] bytes) =>
        Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');

    private static byte[] Base64UrlDecode(string value)
    {
        var padded = value.Replace('-', '+').Replace('_', '/');
        padded = padded.PadRight(padded.Length + (4 - padded.Length % 4) % 4, '=');
        return Convert.FromBase64String(padded);
    }
}

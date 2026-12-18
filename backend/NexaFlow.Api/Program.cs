using System.Diagnostics;
using Jarvis.Api.Services;

// JARVIS API — ASP.NET Core Web API (.NET 8), no external NuGet packages.
// Run locally:  dotnet run --project backend/NexaFlow.Api
// Local URL:    http://localhost:4000 (appsettings.json "Urls")
// On Render:    the platform sets PORT (usually 10000); we bind 0.0.0.0:$PORT,
//               which overrides the localhost URL in appsettings.json.

var builder = WebApplication.CreateBuilder(args);

var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

builder.Services.AddControllers();
builder.Services.AddSingleton<DataStore>();
builder.Services.AddSingleton<AuthService>();

// CORS: the public front-end lives on GitHub Pages; locally it runs on
// another port (e.g. 5173), so any localhost/127.0.0.1 origin is allowed too.
builder.Services.AddCors(options =>
{
    options.AddPolicy("demo", policy => policy
        .SetIsOriginAllowed(origin =>
        {
            if (!Uri.TryCreate(origin, UriKind.Absolute, out var uri)) return false;
            return uri.Host is "localhost" or "127.0.0.1"
                || string.Equals(origin, "https://elsaeed2005.github.io",
                       StringComparison.OrdinalIgnoreCase);
        })
        .AllowAnyMethod()
        .AllowAnyHeader());
});

var app = builder.Build();

// Request logging: "POST /api/alerts -> 201 (2ms)"
app.Use(async (context, next) =>
{
    var stopwatch = Stopwatch.StartNew();
    await next();
    Console.WriteLine(
        $"{context.Request.Method} {context.Request.Path} -> {context.Response.StatusCode} ({stopwatch.ElapsedMilliseconds}ms)");
});

app.UseCors("demo");
app.MapControllers();

// JSON 404 for unknown routes, same shape as the original API.
app.MapFallback(async context =>
{
    context.Response.StatusCode = StatusCodes.Status404NotFound;
    await context.Response.WriteAsJsonAsync(new
    {
        error = $"Not found: {context.Request.Method} {context.Request.Path}"
    });
});

Console.WriteLine("JARVIS API (.NET) starting…");
Console.WriteLine("Health check: GET /api/health");
Console.WriteLine("Demo login:   POST /api/auth/login  { \"email\": \"demo@jarvis.ai\", \"password\": \"demo1234\" }");

app.Run();

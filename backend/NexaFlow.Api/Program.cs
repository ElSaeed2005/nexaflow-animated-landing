using System.Diagnostics;
using Jarvis.Api.Services;

// JARVIS API — ASP.NET Core Web API (.NET 8), no external NuGet packages.
// Run:  dotnet run --project backend/Jarvis.Api
// URL:  http://localhost:4000 (appsettings.json "Urls")

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddSingleton<DataStore>();
builder.Services.AddSingleton<AuthService>();

// Demo CORS: the landing page runs on another local port (5173).
// Production should allow only the real front-end origin.
builder.Services.AddCors(options =>
{
    options.AddPolicy("demo", policy => policy
        .AllowAnyOrigin()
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

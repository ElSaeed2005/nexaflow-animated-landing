using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Jarvis.Api.Services;

/// <summary>
/// Protects an endpoint with Bearer-token auth. Returns the same 401 JSON
/// shape as the original API: { "error": "Missing or invalid token. ..." }.
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public sealed class RequireAuthAttribute : Attribute, IActionFilter
{
    public void OnActionExecuting(ActionExecutingContext context)
    {
        var auth = context.HttpContext.RequestServices.GetRequiredService<AuthService>();
        var claims = auth.VerifyToken(AuthService.BearerToken(context.HttpContext.Request));
        if (claims is null)
        {
            context.Result = new ObjectResult(new
            {
                error = "Missing or invalid token. Log in via POST /api/auth/login"
            })
            { StatusCode = StatusCodes.Status401Unauthorized };
            return;
        }
        context.HttpContext.Items["claims"] = claims;
    }

    public void OnActionExecuted(ActionExecutedContext context)
    {
    }
}

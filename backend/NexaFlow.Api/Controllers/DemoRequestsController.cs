using Microsoft.AspNetCore.Mvc;
using Jarvis.Api.Models;
using Jarvis.Api.Services;

namespace Jarvis.Api.Controllers;

/// <summary>
/// "Book a demo" leads from the landing page.
/// POST is public (it's the marketing form); listing leads requires auth,
/// because they contain people's contact details.
/// </summary>
[ApiController]
[Route("api/demo-requests")]
public sealed class DemoRequestsController : ControllerBase
{
    private static readonly string[] MonthlyOrderBands =
        { "under-1000", "1000-5000", "5000-20000", "20000-100000", "100000-plus" };

    private readonly DataStore _store;

    public DemoRequestsController(DataStore store) => _store = store;

    [HttpPost]
    public IActionResult Create([FromBody] CreateDemoRequestRequest? body)
    {
        if (string.IsNullOrWhiteSpace(body?.Name) || body.Name.Trim().Length < 2)
        {
            return BadRequest(new { error = "name is required" });
        }
        if (string.IsNullOrWhiteSpace(body.Email) || !IsPlausibleEmail(body.Email))
        {
            return BadRequest(new { error = "a valid work email is required" });
        }
        if (string.IsNullOrWhiteSpace(body.Company))
        {
            return BadRequest(new { error = "company is required" });
        }
        var monthlyOrders = string.IsNullOrWhiteSpace(body.MonthlyOrders)
            ? "under-1000"
            : body.MonthlyOrders.Trim();
        if (!MonthlyOrderBands.Contains(monthlyOrders))
        {
            return BadRequest(new
            {
                error = $"monthlyOrders must be one of: {string.Join(", ", MonthlyOrderBands)}"
            });
        }
        var message = (body.Message ?? "").Trim();
        if (message.Length > 2000)
        {
            return BadRequest(new { error = "message must be 2000 characters or fewer" });
        }

        var request = _store.CreateDemoRequest(
            body.Name.Trim(),
            body.Email.Trim().ToLowerInvariant(),
            body.Company.Trim(),
            monthlyOrders,
            message);

        return StatusCode(StatusCodes.Status201Created, new
        {
            demoRequest = request,
            message = "Thanks — your demo request was received. We reply within one business day."
        });
    }

    [HttpGet]
    [RequireAuth]
    public IActionResult Get() => Ok(new { demoRequests = _store.ListDemoRequests() });

    private static bool IsPlausibleEmail(string email)
    {
        var value = email.Trim();
        var at = value.IndexOf('@');
        return at > 0
            && at == value.LastIndexOf('@')
            && value.IndexOf('.', at) > at + 1
            && !value.Contains(' ')
            && value.Length <= 254;
    }
}

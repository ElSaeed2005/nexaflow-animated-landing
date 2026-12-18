namespace Jarvis.Api.Models;

/// <summary>Root shape of Data/db.json (seeded demo data).</summary>
public sealed class Database
{
    public List<User> Users { get; set; } = new();
    public List<Workspace> Workspaces { get; set; } = new();
    public Metrics Metrics { get; set; } = new();
    public List<Alert> Alerts { get; set; } = new();
    public List<DemoRequest> DemoRequests { get; set; } = new();
}

public sealed class User
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    // Demo only: plain text in db.json. Production must hash passwords
    // (ASP.NET Core Identity / BCrypt / Argon2) and never compare raw.
    public string Password { get; set; } = "";
    public string Role { get; set; } = "";
    public string WorkspaceId { get; set; } = "";
}

/// <summary>User shape returned by the API (never includes the password).</summary>
public sealed record PublicUser(string Id, string Name, string Email, string Role, string WorkspaceId)
{
    public static PublicUser From(User user) =>
        new(user.Id, user.Name, user.Email, user.Role, user.WorkspaceId);
}

public sealed class Workspace
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Plan { get; set; } = "";
    public int Members { get; set; }
    public string Currency { get; set; } = "";
    public string Timezone { get; set; } = "";
}

public sealed class Metrics
{
    public Overview Overview { get; set; } = new();
    public List<GrowthWeek> Growth { get; set; } = new();
}

public sealed class Overview
{
    public RevenueMetric Revenue { get; set; } = new();
    public Metric ActiveUsers { get; set; } = new();
    public UnitMetric Retention { get; set; } = new();
}

public sealed class Metric
{
    public long Value { get; set; }
    public double ChangePercent { get; set; }
}

public sealed class RevenueMetric
{
    public long Value { get; set; }
    public long Display { get; set; }
    public string Unit { get; set; } = "";
    public double ChangePercent { get; set; }
}

public sealed class UnitMetric
{
    public long Value { get; set; }
    public string Unit { get; set; } = "";
    public double ChangePercent { get; set; }
}

public sealed class GrowthWeek
{
    public int Week { get; set; }
    public long Signups { get; set; }
    public long Revenue { get; set; }
    public int HeightPercent { get; set; }
}

public sealed class Alert
{
    public string Id { get; set; } = "";
    public string Type { get; set; } = "";
    public string Channel { get; set; } = "";
    public double Threshold { get; set; }
    public string Message { get; set; } = "";
    public bool Enabled { get; set; }
    public string CreatedAt { get; set; } = "";
}

/// <summary>POST /api/auth/login body.</summary>
public sealed class LoginRequest
{
    public string? Email { get; set; }
    public string? Password { get; set; }
}

/// <summary>POST /api/alerts body.</summary>
public sealed class CreateAlertRequest
{
    public string? Type { get; set; }
    public string? Channel { get; set; }
    public double? Threshold { get; set; }
    public string? Message { get; set; }
}

/// <summary>A "book a demo" lead captured from the landing page form.</summary>
public sealed class DemoRequest
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Company { get; set; } = "";
    public string MonthlyOrders { get; set; } = "";
    public string Message { get; set; } = "";
    public string Status { get; set; } = "new";
    public string CreatedAt { get; set; } = "";
}

/// <summary>POST /api/demo-requests body.</summary>
public sealed class CreateDemoRequestRequest
{
    public string? Name { get; set; }
    public string? Email { get; set; }
    public string? Company { get; set; }
    public string? MonthlyOrders { get; set; }
    public string? Message { get; set; }
}

/// <summary>Claims carried inside a verified token.</summary>
public sealed record TokenClaims(
    string Sub, string Email, string Name, string Role, string WorkspaceId, long Iat, long Exp);

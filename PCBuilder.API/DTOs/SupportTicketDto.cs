namespace PCBuilder.API.DTOs
{
    public class SupportTicketDto
    {
        public int Id { get; set; }
        public string UserId { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string? Reply { get; set; }
        public int Status { get; set; }
        public DateTime CreatedAt { get; set; }
    }
    
    public class CreateSupportTicketDto
    {
        public string Message { get; set; } = string.Empty;
    }

    public class ReplySupportTicketDto
    {
        public string Reply { get; set; } = string.Empty;
    }
}

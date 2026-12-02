namespace PCBuilder.API.DTOs
{
    public class CheckoutRequestDto
    {
        public List<int> ComponentIds { get; set; } = new();
        public bool IsCustomBuild { get; set; }
        public string DeliveryAddress { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
    }
}

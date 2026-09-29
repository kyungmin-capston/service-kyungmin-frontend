output "host_instance_id" {
  description = "GitHub Actions 변수 HOST_INSTANCE_ID로 등록할 값"
  value       = module.host.instance_id
}

output "host_public_ip" {
  description = "고정 퍼블릭 IP. VITE_API_BASE_URL 등에서 backend 호출 시 참고 (backend는 별도 인스턴스)."
  value       = module.host.public_ip
}

output "host_security_group_id" {
  value = module.host.security_group_id
}

output "frontend_ecr_repository_url" {
  value = module.frontend_service.ecr_repository_url
}

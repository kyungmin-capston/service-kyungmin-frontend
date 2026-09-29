module "frontend_service" {
  source = "git::https://github.com/kyungmin-capston/module-terrashell.git//modules/service?ref=v1.0.1"

  service_name = "frontend"

  create_dns_record = var.frontend_dns_record_name != null
  route53_zone_id   = var.route53_zone_id
  dns_record_name   = var.frontend_dns_record_name
  host_public_ip    = module.host.public_ip

  tags = local.tags
}

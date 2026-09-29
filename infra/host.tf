# frontend 전용 EC2 호스트. backend(service-kyungmin-backend/infra)와는 별도 인스턴스로 분리한다.
module "host" {
  source = "git::https://github.com/kyungmin-capston/module-terrashell.git//modules/host?ref=v1.0.1"

  name          = "${var.project}-frontend"
  instance_type = var.instance_type
  key_name      = var.key_name

  tags = local.tags
}

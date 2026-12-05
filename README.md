<!--
Project overview, development setup, and release process for the Internauten B2B Offer module.
Copyright (c) 2026 die.internauten.ch GmbH
License: MIT
-->

# Internauten B2B Offer

[![Sponsor](https://img.shields.io/badge/Sponsor-GitHub%20Sponsors-ea4aaa?logo=githubsponsors)](https://github.com/sponsors/internauten)
[![Stars](https://img.shields.io/github/stars/internauten/InternautenB2BOffer?style=social)](https://github.com/internauten/InternautenB2BOffer/stargazers)
[![Release](https://img.shields.io/github/v/release/internauten/InternautenB2BOffer?sort=semver)](https://github.com/internauten/InternautenB2BOffer/releases)
[![License](https://img.shields.io/github/license/internauten/InternautenB2BOffer)](https://github.com/internauten/InternautenB2BOffer/blob/main/LICENSE)

Payment module that adds a "Get Offer" payment method. Customers place the order and it is set to a pending "Awaiting Get Offer" state so you can review and respond with a custom offer.

## Features

- Adds a checkout payment method: Get Offer.
- Creates a pending order in "Awaiting Get Offer" state.
- Adds two extra order states for your workflow: "Offer accepted" and "Offer rejected".
- Labels the checkout order button "Request offer" while Get Offer is selected.
- Custom order confirmation message for this payment method.
- Replaces the standard order confirmation email with an "Offer request" email.
- Sends custom emails for "Offer accepted" and "Offer rejected" with full order details.
- Lets customers order an accepted offer through the regular checkout (with free choice of carrier and payment method), within a configurable number of days after acceptance. The offer prices are kept.
- Cancels rejected offers automatically so their reserved stock is released.
- Suppresses the "order changed" email (`ps_emailalerts`) when products of an offer are edited, except for offers in state "Offer ordered".
- Back office settings for the email template source and debug logging.
- Back office email preview: render any module email with the data of an existing order without sending it.
- Can limit the payment method to carts with at least one product without a reseller price (setting "Reseller group", see the [module README](internautenb2boffer/README.md#reseller-group)).

See the [module README](internautenb2boffer/README.md) for usage, configuration, and email template details.

## Installation

See the [module README](internautenb2boffer/README.md#installation).

## Development

### Prepare Dev Environment

If your Shop is running on Azure best would be that you use a copy of the production system.
To clone a Unix VM on Azure, follow these steps:

1. Stop the VM and deallocate it.
2. Create a snapshot of the OS disk or create a managed image.
3. Create a new VM and choose the snapshot/image as the source.
4. Set the VM size, network, and name for the new copy.
5. Start the new VM and verify it boots correctly.
6. Change URL in nginx
    ```bash
    sudo nano /etc/nginx/sites-available/prestashop
    sudo nginx -s reload
    ```
7. Create a new certificate
    ```bash
    sudo certbot --nginx
    sudo nginx -s reload
    ```

8. Delete Cache
    ```bash
    cd /var/www/prestashop/
    sudo rm -rf var/cache/*
    sudo reboot
    ```
9. Set Prestashop URL   
    Use an appropriate SQL client, adjust URL and shop ID
    ```sql
    UPDATE prestashop.ps_shop_url SET `domain`='your.new.test.url',`domain_ssl`='your.new.test.url' WHERE id_shop_url=1;
    ```

### Get Module and install it

1. Clone your fork of this repository
    ```bash
    cd ~ 
    git clone https://github.com/yourgithub/InternautenB2BOffer.git
    ```
2. Set owner, group, and permissions
    ```bash
    sudo chown -R www-data:www-data ~/InternautenB2BOffer/internautenb2boffer
    ```
3. Create symlink and set group:owner
    ```bash
    sudo ln -s ~/InternautenB2BOffer/internautenb2boffer /var/www/prestashop/modules/internautenb2boffer
    sudo chown -h www-data:www-data ~/InternautenB2BOffer/internautenb2boffer
    sudo chown -h www-data:www-data /var/www/prestashop/modules/internautenb2boffer
    ```
4. Activate and configure Module in Prestashop   
    In Prestashop backend go to Module Manager / not installed Modules and install the module. 

## Releases via Tags

This repository includes a GitHub Actions workflow that automatically creates a GitHub Release when you push a tag that matches the `v*` schema (for example: `v1.0.0`).

- Workflow file: `.github/workflows/release-on-tag.yml`
- Trigger: push of tags starting with `v`
- Release notes: generated from commit messages between the previous `v*` tag and the current tag
- Release asset: module ZIP file attached as `internautenb2boffer-v<version>.zip`

Example:

```bash
git tag v1.0.0
git push origin v1.0.0
```

### Create and push tag from module version

You can create and push a release tag directly from the version in `internautenb2boffer/internautenb2boffer.php` (`$this->version`) with:

```bash
./scripts/tag-from-module-version.sh
```

The script reads the module version, creates an annotated tag in the format `v<version>`, and pushes it to `origin`.

Use a dry-run to preview the tag command without creating or pushing anything:

```bash
./scripts/tag-from-module-version.sh --dry-run
```

## License

This project is licensed under the MIT License. See details [`LICENSE`](LICENSE).

Copyright (c) 2026 die.internauten.ch GmbH

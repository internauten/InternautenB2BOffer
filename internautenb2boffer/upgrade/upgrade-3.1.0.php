<?php

declare(strict_types=1);

// Adds the reseller group setting; 0 keeps the offer payment method always available.
// Copyright (c) 2026 die.internauten.ch GmbH
// License: MIT

if (!defined('_PS_VERSION_')) {
    exit;
}

function upgrade_module_3_1_0(Internautenb2boffer $module): bool
{
    return Configuration::updateValue(Internautenb2boffer::RESELLER_GROUP_CONFIG_KEY, 0);
}
